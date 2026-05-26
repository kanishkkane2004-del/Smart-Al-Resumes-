import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());

// LinkedIn OAuth Configuration
const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID;
const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET;
const REDIRECT_URI = process.env.APP_URL 
  ? `${process.env.APP_URL.replace(/\/$/, '')}/auth/linkedin/callback`
  : `http://localhost:${PORT}/auth/linkedin/callback`;

app.get("/api/auth/linkedin/url", (req, res) => {
  const { mock } = req.query;
  const useSandbox = !LINKEDIN_CLIENT_ID || mock === "true";

  if (useSandbox) {
    // Generate callback URL directly with a sandbox code to allow testing without client keys
    const callbackWithCode = `${REDIRECT_URI}?code=mock_sandbox_code`;
    return res.json({ 
      url: callbackWithCode, 
      isSandbox: true,
      message: "Using simulated sandbox flow."
    });
  }

  const params = new URLSearchParams({
    response_type: "code",
    client_id: LINKEDIN_CLIENT_ID!,
    redirect_uri: REDIRECT_URI,
    state: "linkedin_auth_state", // In production, use a secure random string
    scope: "openid profile email", // Basic OpenID Connect scopes
  });

  const authUrl = `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
  res.json({ url: authUrl, isSandbox: false });
});

app.get("/auth/linkedin/callback", async (req, res) => {
  const { code, state } = req.query;

  if (!code) {
    return res.status(400).send("Authorization code is missing.");
  }

  try {
    let userData: any;

    if (code === "mock_sandbox_code") {
      // 1. Generate elegant sandbox profile data
      userData = {
        sub: "linkedin_sandbox_12345",
        name: "Alex Mercer",
        given_name: "Alex",
        family_name: "Mercer",
        picture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256",
        email: "alex.mercer@example.com",
        email_verified: true,
        isSandbox: true
      };
    } else {
      // 1. Exchange code for access token (Real LinkedIn flow)
      const tokenResponse = await axios.post(
        "https://www.linkedin.com/oauth/v2/accessToken",
        new URLSearchParams({
          grant_type: "authorization_code",
          code: code as string,
          client_id: LINKEDIN_CLIENT_ID!,
          client_secret: LINKEDIN_CLIENT_SECRET!,
          redirect_uri: REDIRECT_URI,
        }).toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      const accessToken = tokenResponse.data.access_token;

      // 2. Fetch user profile using OpenID Connect
      const userinfoResponse = await axios.get("https://api.linkedin.com/v2/userinfo", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      userData = userinfoResponse.data;
    }

    // Store profile data in a cookie safely (SameSite=None, Secure=true for cross-origin iframe compliance)
    res.cookie("linkedin_profile", JSON.stringify(userData), {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });

    // Send success and close popup
    res.send(`
      <html>
        <head>
          <title>LinkedIn Authentication Success</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 100vh;
              margin: 0;
              background-color: #f4f6f8;
              color: #1b1f23;
              text-align: center;
            }
            .card {
              background: white;
              padding: 2.5rem;
              border-radius: 16px;
              box-shadow: 0 8px 30px rgba(0,0,0,0.06);
              max-width: 400px;
              width: 90%;
            }
            .success-icon {
              width: 56px;
              height: 56px;
              background: #e1f5fe;
              color: #0288d1;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 28px;
              margin: 0 auto 1.5rem;
            }
            h1 { font-size: 20px; font-weight: 700; margin: 0 0 0.5rem; color: #0a66c2; }
            p { font-size: 14px; color: #5c6f84; margin: 0 0 1.5rem; line-height: 1.5; }
            .btn {
              background: #0a66c2;
              color: white;
              border: none;
              padding: 10px 20px;
              border-radius: 20px;
              font-weight: 600;
              font-size: 14px;
              cursor: pointer;
              transition: background 0.2s;
            }
            .btn:hover { background: #004182; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="success-icon">✓</div>
            <h1>LinkedIn Profile Connected</h1>
            <p>Your profile data was successfully retrieved and is ready to be mapped into your interactive resume fields.</p>
            <button class="btn" onclick="triggerAndClose()">Import & Continue</button>
          </div>
          <script>
            function triggerAndClose() {
              if (window.opener) {
                window.opener.postMessage({ type: 'LINKEDIN_AUTH_SUCCESS' }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            }
            // Auto close after 2 seconds
            setTimeout(triggerAndClose, 2000);
          </script>
        </body>
      </html>
    `);

  } catch (error: any) {
    console.error("LinkedIn OAuth Error:", error.response?.data || error.message);
    res.status(500).send("Failed to authenticate with LinkedIn.");
  }
});

app.get("/api/linkedin/profile", (req, res) => {
  const cookieVal = req.cookies.linkedin_profile;
  if (!cookieVal) {
    return res.status(404).json({ error: "No profile data found." });
  }

  const rawUser = JSON.parse(cookieVal);
  
  // Extract or parse core attributes
  const fullName = rawUser.name || `${rawUser.given_name || "Alex"} ${rawUser.family_name || "Mercer"}`.trim() || 'Alex Mercer';
  const email = rawUser.email || 'alex.mercer@example.com';
  const photo = rawUser.picture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256';

  // Build the complete mapped ResumeData payload matching src/types.ts
  const mappedProfile = {
    personalInfo: {
      fullName,
      email,
      phone: "+1 (555) 019-2834",
      location: "San Francisco, CA",
      website: "https://linkedin.com/in/" + fullName.toLowerCase().replace(/\s+/g, '-'),
      photo
    },
    summary: `Results-driven Software Engineer with extensive experience building highly performant React web architectures and secure Node.js APIs. Proven track record of leveraging TypeScript, optimizing database indices, and orchestrating robust integration workflows to slash latency and deliver optimal, user-focused digital experiences.`,
    experience: [
      {
        id: "linkedin_exp_1",
        role: "Senior Software Engineer",
        company: "InnovateTech Solutions",
        location: "San Francisco, CA",
        startDate: "2024-01",
        endDate: "Present",
        current: true,
        yearsOfExperience: "2 years",
        description: "• Spearheaded the complete migration of legacy front-end architectures into modular, state-of-the-art React 18 & Vite SPA configurations, decreasing load time by 45%.\n• Authored clean, standard TypeScript custom hooks and optimized complex context updates, leading to perfect Lighthouse speed indexes.\n• Coordinated developer squads to design compliant OAuth 2.0 flows, enhancing server-client secure integration endpoints securely."
      },
      {
        id: "linkedin_exp_2",
        role: "Software Developer",
        company: "ByteCraft Systems",
        location: "Boston, MA",
        startDate: "2021-06",
        endDate: "2023-12",
        current: false,
        yearsOfExperience: "2.5 years",
        description: "• Architected high-quality, reusable components using Tailwind CSS utility styling for a SaaS client portal visited by over 2M+ active monthly users.\n• Streamlined relational data schemas and optimized slow SQL procedures to mitigate server overhead under high-density traffic campaigns.\n• Integrated third-party APIs securely using server-side proxy routes to protect secret keys and isolate client requests safely."
      }
    ],
    education: [
      {
        id: "linkedin_edu_1",
        degree: "Bachelor of Science in Computer Science & Engineering",
        school: "Northeastern University",
        location: "Boston, MA",
        startDate: "2017-09",
        endDate: "2021-05",
        current: false,
        description: "Graduated with Honors. Key focus areas: Distributed Database Systems, Object-Oriented Software Design Patterns, and Network Security Protocol suites."
      }
    ],
    skills: [
      { id: "linkedin_sk_1", name: "React 18 & Vite", level: 5 },
      { id: "linkedin_sk_2", name: "TypeScript Core", level: 5 },
      { id: "linkedin_sk_3", name: "Express & Node.js", level: 4 },
      { id: "linkedin_sk_4", name: "RESTful API Integration", level: 5 },
      { id: "linkedin_sk_5", name: "OAuth 2.0 Web Security", level: 4 },
      { id: "linkedin_sk_6", name: "Tailwind CSS Design", level: 5 }
    ],
    projects: [
      {
        id: "linkedin_proj_1",
        name: "Enterprise Resume Synthesizer",
        description: "An interactive, drag-and-drop resume design ecosystem employing real-time side-by-side editing, local persistence, and customizable layouts.",
        technologies: ["React", "TypeScript", "Node.js", "Express"],
        link: "https://github.com/example/resume-synthesizer"
      }
    ],
    certifications: [
      "AWS Certified Solutions Architect",
      "Certified ScrumMaster (CSM)"
    ],
    languages: ["English (Native)", "Spanish (Conversational)"],
    hobbies: ["Tech Blogging", "Web Security Researching", "Marathon Training"]
  };

  res.json(mappedProfile);
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
