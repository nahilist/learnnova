const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3000";

function extractCookieHeader(headers) {
  const setCookies = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];
  if (setCookies.length > 0) {
    return setCookies.map((c) => c.split(";")[0]).join("; ");
  }
  const single = headers.get("set-cookie");
  return single ? single.split(";")[0] : "";
}

async function runTests() {
  console.log("==========================================");
  console.log("   LEARNNOVA NEON SERVICES E2E TEST       ");
  console.log("==========================================\n");

  const results = {
    pages: false,
    neonAuth: false,
    postgres: false,
    objectStorage: false,
  };

  let authCookie = "";

  // 1. Test Static & App Pages
  try {
    console.log("[1/4] Testing Frontend Routes...");
    const homeRes = await fetch(`${BASE_URL}/`);
    const signinRes = await fetch(`${BASE_URL}/signin`);
    const appRes = await fetch(`${BASE_URL}/app`);
    console.log(`- GET / : ${homeRes.status}, GET /signin : ${signinRes.status}, GET /app : ${appRes.status}`);

    if (homeRes.ok && signinRes.ok && appRes.ok) {
      results.pages = true;
      console.log("=> Frontend Pages: PASSED\n");
    }
  } catch (err) {
    console.error("Frontend pages test failed:", err.message);
  }

  // 2. Test Neon Auth Sign Up & Session Cookie
  try {
    console.log("[2/4] Testing Neon Auth (Managed Better Auth Service)...");
    const testEmail = `neon_test_${Date.now()}@example.com`;
    const signUpRes = await fetch(`${BASE_URL}/api/auth/sign-up/email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: BASE_URL,
      },
      body: JSON.stringify({
        email: testEmail,
        password: "TestPassword123!",
        name: "Neon E2E User",
      }),
    });

    authCookie = extractCookieHeader(signUpRes.headers);
    console.log(`- POST /api/auth/sign-up/email : HTTP ${signUpRes.status}`);

    const sessionRes = await fetch(`${BASE_URL}/api/auth/get-session`, {
      headers: authCookie ? { Cookie: authCookie } : {},
    });
    console.log(`- GET /api/auth/get-session : HTTP ${sessionRes.status}`);

    if (signUpRes.ok && sessionRes.ok && authCookie) {
      results.neonAuth = true;
      console.log("=> Neon Auth Service: PASSED\n");
    }
  } catch (err) {
    console.error("Neon Auth test failed:", err.message);
  }

  // 3. Test Authenticated Neon Lakebase Postgres Workspace + Leads + Quiz CRUD
  try {
    console.log("[3/4] Testing Authenticated Neon Lakebase Postgres Service...");
    const getWs = await fetch(`${BASE_URL}/api/workspace`, {
      headers: { Cookie: authCookie },
    });
    console.log(`- GET /api/workspace : HTTP ${getWs.status}`);
    const wsData = await getWs.json();

    const spacePayload = {
      space: {
        id: `space_${Date.now()}`,
        title: "Quantum Computing & Neon",
        count: 0,
        bgGradient: "from-purple-800 to-indigo-900",
        description: "Study quantum algorithms and database branching.",
      },
    };
    const postSpace = await fetch(`${BASE_URL}/api/workspace/spaces`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: authCookie },
      body: JSON.stringify(spacePayload),
    });
    const createdSpace = await postSpace.json();

    const docId = `doc_${Date.now()}`;
    const postDoc = await fetch(`${BASE_URL}/api/workspace/documents`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: authCookie },
      body: JSON.stringify({
        document: {
          id: docId,
          title: "Neon Lakebase Architecture Notes",
          type: "pdf",
          space: createdSpace.title,
          date: "Today",
          pagesOrDuration: "12 pages",
          summaryText: "Storage decoupled from compute with copy-on-write branching.",
        },
      }),
    });

    const verifyWs = await fetch(`${BASE_URL}/api/workspace`, {
      headers: { Cookie: authCookie },
    });
    const verifyData = await verifyWs.json();
    const foundDoc = verifyData.documents?.some((d) => d.id === docId);

    const delDoc = await fetch(`${BASE_URL}/api/workspace/documents?id=${encodeURIComponent(docId)}`, {
      method: "DELETE",
      headers: { Cookie: authCookie },
    });

    if (getWs.ok && postSpace.ok && postDoc.ok && foundDoc && delDoc.ok) {
      results.postgres = true;
      console.log(`=> Neon Lakebase Postgres Service: PASSED (spaces=${wsData.spaces?.length || 0})\n`);
    }
  } catch (err) {
    console.error("Postgres service test failed:", err.message);
  }

  // 4. Test Authenticated Neon Object Storage Service (S3)
  try {
    console.log("[4/4] Testing Authenticated Neon Object Storage Service...");
    const testFileName = `e2e-test-${Date.now()}.txt`;
    const fileContent = "This is a test upload to Neon Object Storage via LearnNova API.";
    const form = new FormData();
    form.append("file", new Blob([fileContent], { type: "text/plain" }), testFileName);

    const uploadRes = await fetch(`${BASE_URL}/api/storage/upload`, {
      method: "POST",
      headers: { Cookie: authCookie },
      body: form,
    });
    const uploadData = await uploadRes.json();
    console.log(`- POST /api/storage/upload : HTTP ${uploadRes.status}`);

    const downloadRes = await fetch(
      `${BASE_URL}/api/storage/download?key=${encodeURIComponent(uploadData.key)}`,
      { headers: { Cookie: authCookie } }
    );
    const downloadedText = await downloadRes.text();
    const matches = downloadedText === fileContent;

    if (uploadRes.ok && downloadRes.ok && matches) {
      results.objectStorage = true;
      console.log("=> Neon Object Storage Service: PASSED\n");
    }
  } catch (err) {
    console.error("Object storage test failed:", err.message);
  }

  console.log("==========================================");
  console.log("           FINAL TEST SUMMARY             ");
  console.log("==========================================");
  console.log(`Frontend Pages:       ${results.pages ? "PASS" : "FAIL"}`);
  console.log(`Neon Auth:            ${results.neonAuth ? "PASS" : "FAIL"}`);
  console.log(`Lakebase Postgres:    ${results.postgres ? "PASS" : "FAIL"}`);
  console.log(`Object Storage:       ${results.objectStorage ? "PASS" : "FAIL"}`);
  console.log("==========================================");

  if (!Object.values(results).every(Boolean)) {
    process.exit(1);
  }
}

runTests();
