import { NextRequest, NextResponse } from "next/server";
import { createIssue, findIssueById, updateIssue } from "@/lib/issuesStore";

// Reverse geocode coordinates to get address
async function getAddressFromCoordinates(lat: number, lng: number) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;
    console.log("Fetching address from:", url);
    
    const response = await fetch(url, { 
      signal: AbortSignal.timeout(5000),
      headers: {
        'Accept': 'application/json',
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log("Nominatim response:", data);
      
      const address = data.address || {};
      
      // Try to get the most specific location name available
      let displayName = 
        address.residential ||
        address.house ||
        address.building ||
        address.shop ||
        address.college ||
        address.school ||
        address.hospital ||
        address.village ||
        address.town ||
        address.city ||
        address.county ||
        address.district ||
        address.region ||
        data.name;
      
      // Fallback to display_name if we don't have specific fields
      if (!displayName && data.display_name) {
        displayName = data.display_name.split(',')[0]; // Get first part
      }
      
      // Final fallback to coordinates
      if (!displayName) {
        displayName = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      }
      
      const result = {
        address: displayName,
        city: address.city || address.town || address.village || address.county || "",
        state: address.state || address.county || address.region || "",
      };
      
      console.log("Address result:", result);
      return result;
    } else {
      console.warn("Nominatim API error:", response.status, response.statusText);
    }
  } catch (err) {
    console.warn("Could not get address from coordinates", err);
  }
  return {
    address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    city: "",
    state: "",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("Report API received:", body);
    const submittedClassification = body.category || body.classification || "";
    const submittedPriority = body.priority || "none";

    // Format location as string
    let locationStr = null;
    let addressData = { address: "", city: "", state: "" };
    const hasCoordinates =
      typeof body.location?.lat === "number" &&
      typeof body.location?.lng === "number" &&
      Number.isFinite(body.location.lat) &&
      Number.isFinite(body.location.lng);
    
    if (hasCoordinates) {
      locationStr = `${body.location.lat.toFixed(4)}, ${body.location.lng.toFixed(4)}`;
      // Get detailed address information
      console.log("Getting address for:", body.location.lat, body.location.lng);
      addressData = await getAddressFromCoordinates(body.location.lat, body.location.lng);
      console.log("Got address data:", addressData);
    }

    // Create issue in frontend store with proper status
    // Don't store huge base64 photos in the store - just store metadata
    const { issue, deduplicated } = createIssue({
      requestId: body.requestId || body.clientRequestId || null,
      userId: body.userId || "anonymous",
      reporterType: body.reporterType || "anonymous",
      reporterName: body.reporterName || "Anonymous",
      reporterEmail: body.reporterEmail || null,
      title: body.title || body.description || "Reported Issue",
      classification: submittedClassification,
      description: body.description || "",
      photoUrl: body.photo || body.photoUrl,
      location: addressData.address || locationStr,
      latitude: body.location?.lat,
      longitude: body.location?.lng,
      formattedAddress: addressData.address,
      city: addressData.city,
      state: addressData.state,
      status: "submitted",
      priority: submittedPriority,
    });

    console.log("Issue created in frontend store:", issue);

    // Also send to backend for persistence
    if (!deduplicated) {
      try {
        const backendResponse = await fetch("http://localhost:5000/api/reports", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: body.description ? body.description.substring(0, 50) : "Issue Report",
            category: submittedClassification || (body.description ? body.description.substring(0, 30) : "General"),
            description: body.description || "",
            imageUrl: body.photo || body.photoUrl || null,
            photoUrl: body.photo || body.photoUrl || null,
            lat: body.location?.lat || 0,
            lng: body.location?.lng || 0,
            latitude: body.location?.lat || 0,
            longitude: body.location?.lng || 0,
            address: addressData.address || locationStr,
            city: addressData.city,
            state: addressData.state,
            source: body.photoSource || "camera",
            reportedBy: body.userId || "anonymous",
            userId: body.userId || null,
            reporterType: body.reporterType || "anonymous",
            reporterName: body.reporterName || "Anonymous",
            reporterEmail: body.reporterEmail || null,
            frontendIssueId: issue.id,
            requestId: body.requestId || body.clientRequestId || null,
            status: "Pending",
            priority: submittedPriority || "Medium",
          }),
        });

        if (backendResponse.ok) {
          const backendIssue = await backendResponse.json();
          const backendData = backendIssue?.data || backendIssue;
          const backendId = backendData?._id || backendData?.id || null;

          updateIssue(issue.id, {
            backendId,
            title: backendData?.title || backendData?.category || issue.title,
            classification: backendData?.category || submittedClassification || issue.classification,
            description: backendData?.description || issue.description,
            photoUrl: backendData?.imageUrl || backendData?.photoUrl || backendData?.photo || issue.photoUrl,
            status: backendData?.status,
            priority: backendData?.priority,
            location: backendData?.address || issue.location,
            latitude: backendData?.lat ?? backendData?.latitude ?? issue.latitude,
            longitude: backendData?.lng ?? backendData?.longitude ?? issue.longitude,
            formattedAddress: backendData?.address || issue.formattedAddress,
            city: backendData?.city || issue.city,
            state: backendData?.state || issue.state,
          });

          console.log("Issue saved to backend:", backendIssue);
        } else {
          console.warn("Backend report save failed, but frontend saved locally");
        }
      } catch (backendError) {
        console.warn("Could not reach backend, issue saved locally", backendError);
      }
    }

    return NextResponse.json(
      { ok: true, issue: findIssueById(issue.id) || issue, duplicate: deduplicated },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in POST /api/issues/report:", error);
    return NextResponse.json(
      { ok: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
