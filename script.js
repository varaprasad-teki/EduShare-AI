
/* ==========================================
   EDUSHARE AI - HOMEPAGE JAVASCRIPT
   SUPABASE + LIVE STATISTICS + NOTES
   + REAL QUESTION PAPERS
========================================== */


// ==========================================
// 1. SUPABASE CONNECTION
// ==========================================

const supabaseUrl =
"https://bijhezzkkvwatmakcnfq.supabase.co";

const supabaseKey =
"sb_publishable_cJgLaumFHF-DdpkPm-xFjA_X0cYDC8-";

const supabaseClient =
window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);


// ==========================================
// 2. GLOBAL USER DETAILS
// ==========================================

let currentUser = null;
let currentRole = null;

let approvedQuestionPapers = [];
let approvedNotes = [];

// ==========================================
// 3. LIVE STATISTICS
// ==========================================

async function loadLiveStats() {

    const approvedElement =
        document.getElementById("stat-approved-notes");

    const studentsElement =
        document.getElementById("stat-students");

    const uploadsElement =
        document.getElementById("stat-total-uploads");

    const pendingElement =
        document.getElementById("stat-pending-notes");

    if (
        !approvedElement ||
        !studentsElement ||
        !uploadsElement ||
        !pendingElement
    ) return;

    try {

        const { data, error } =
            await supabaseClient.rpc("get_homepage_stats");

        if (error) throw error;

        if (!data) {
            throw new Error("Statistics data not available.");
        }

        approvedElement.textContent =
            Number(data.approved_notes).toLocaleString("en-IN");

        studentsElement.textContent =
            Number(data.students).toLocaleString("en-IN");

        uploadsElement.textContent =
            Number(data.total_uploads).toLocaleString("en-IN");

        pendingElement.textContent =
            Number(data.pending_notes).toLocaleString("en-IN");

    } catch (error) {

        console.error("Live Stats Error:", error);

        approvedElement.textContent = "—";
        studentsElement.textContent = "—";
        uploadsElement.textContent = "—";
        pendingElement.textContent = "—";

    }

}


// ==========================================
// 4. LOGIN REQUIRED FOR UPLOAD
// ==========================================

async function requireLoginForUpload() {

    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error) {

        alert("Unable to check login: " + error.message);
        return;
    }

    if (!data.session) {

        alert("Please login to upload PDF.");

        window.location.href =
            "login.html?role=student";

        return;
    }

    currentUser = data.session.user;

    const { data: profile, error: profileError } =
        await supabaseClient
            .from("profiles")
            .select("role")
            .eq("id", currentUser.id)
            .single();

    if (profileError || !profile) {

        alert("User profile not found.");
        return;
    }

    currentRole = profile.role;

    if (
        currentRole !== "student" &&
        currentRole !== "admin"
    ) {

        alert("Valid account profile not found.");
        return;
    }

    alert("You are logged in. Please use the dashboard to upload.");

}


// ==========================================
// 5. LOGOUT
// ==========================================

async function logoutUser() {

    const { error } =
        await supabaseClient.auth.signOut();

    if (error) {

        alert(error.message);
        return;
    }

    currentUser = null;
    currentRole = null;

    window.location.replace("intex.html");

}


// ==========================================
// 6. SHOW APPROVED NOTES
// ==========================================

async function showNotes() {

    await loadNotes();

    const container =
        document.querySelector(".notes-container");

    if (container) {

        container.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }

}

// ==========================================
// LOAD APPROVED NOTES
// ==========================================

async function loadNotes() {

    const container =
        document.querySelector(".notes-container");

    if (!container) return;

    container.innerHTML = "<p>Loading notes...</p>";

    try {

        const { data, error } =
            await supabaseClient
                .from("notes")
                .select("id,title,subject,pdf_url,status")
                .eq("status", "approved");

        if (error) throw error;

        approvedNotes = data || [];

        renderNotes();

    } catch (error) {

        console.error("Notes loading error:", error);

        container.textContent =
            "Unable to load notes: " + error.message;

    }

}


// ==========================================
// DISPLAY NOTES
// ==========================================

function renderNotes(searchTerm = "") {

    const container =
        document.querySelector(".notes-container");

    if (!container) return;

    const filter =
        searchTerm.trim().toLowerCase();

    const filteredNotes =
        approvedNotes.filter(note => {

            const title =
                (note.title || "").toLowerCase();

            const subject =
                (note.subject || "").toLowerCase();

            return title.includes(filter) ||
                   subject.includes(filter);

        });

    container.innerHTML = "";

    if (approvedNotes.length === 0) {

        container.innerHTML =
            "<p>No approved notes available.</p>";

        return;
    }

    if (filteredNotes.length === 0) {

        container.innerHTML =
            "<p>No notes match your search.</p>";

        return;
    }

    // Show only 3 by default.
    // Search shows all matching notes.

    const displayNotes = filter
        ? filteredNotes
        : filteredNotes.slice(0, 3);

    displayNotes.forEach(note => {

        const card =
            document.createElement("div");

        card.className = "note-card";

        const icon =
            document.createElement("i");

        icon.className = "fas fa-file-pdf";

        const heading =
            document.createElement("h3");

        heading.textContent =
            note.subject || "General";

        const description =
            document.createElement("p");

        description.textContent =
            note.title || "Untitled";

        const buttons =
            document.createElement("div");

        buttons.className = "note-buttons";

        const preview =
            document.createElement("button");

        preview.type = "button";
        preview.textContent = "Preview";

        preview.addEventListener("click", () => {
            previewNote(note.pdf_url);
        });

        const download =
            document.createElement("button");

        download.type = "button";
        download.textContent = "Download";

        download.addEventListener("click", () => {
            downloadNote(note.pdf_url);
        });

        buttons.append(preview, download);

        card.append(
            icon,
            heading,
            description,
            buttons
        );

        container.appendChild(card);

    });

}

// ==========================================
// 8. PDF PREVIEW
// ==========================================

function previewNote(url) {

    if (!url) {

        alert("PDF URL not available.");
        return;
    }

    window.open(url, "_blank", "noopener,noreferrer");

}


// ==========================================
// 9. PDF DOWNLOAD
// ==========================================

function downloadNote(url) {

    if (!url) {

        alert("PDF URL not available.");
        return;
    }

    const link =
        document.createElement("a");

    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    link.download = "";

    document.body.appendChild(link);

    link.click();

    link.remove();

}


// ==========================================
// 10. SEARCH NOTES
// ==========================================

// ==========================================
// SEARCH NOTES
// ==========================================

function initializeSearch() {

    const searchInput =
        document.getElementById("search-input");

    if (!searchInput) return;

    searchInput.addEventListener("input", () => {

        renderNotes(searchInput.value);

    });

}

// ==========================================
// 11. LOAD REAL QUESTION PAPERS
// ==========================================

async function loadQuestionPapers() {

    const container =
        document.getElementById("paper-grid");

    if (!container) return;

    container.innerHTML =
        "<p>Loading approved question papers...</p>";

    try {

        const { data, error } =
            await supabaseClient
                .from("question_papers")
                .select("id,title,subject,pdf_url,status")
                .eq("status", "approved");

        if (error) throw error;

        approvedQuestionPapers = data || [];

        renderQuestionPapers();

        console.log(
            "Approved Question Papers:",
            approvedQuestionPapers
        );

    } catch (error) {

        console.error(
            "Question Papers Loading Error:",
            error
        );

        container.textContent =
            "Unable to load question papers: " + error.message;

    }

}


// ==========================================
// 12. DISPLAY QUESTION PAPERS
// ==========================================

function renderQuestionPapers(searchTerm = "") {

    const container =
        document.getElementById("paper-grid");

    if (!container) return;

    const filter =
        searchTerm.trim().toLowerCase();

    const filteredPapers =
        approvedQuestionPapers.filter(paper => {

            const title =
                (paper.title || "").toLowerCase();

            const subject =
                (paper.subject || "").toLowerCase();

            return (
                title.includes(filter) ||
                subject.includes(filter)
            );

        });

    container.innerHTML = "";

    if (approvedQuestionPapers.length === 0) {

        container.innerHTML =
            "<p>No approved question papers available.</p>";

        return;
    }

    if (filteredPapers.length === 0) {

        container.innerHTML =
            "<p>No question papers match your search.</p>";

        return;
    }

   const displayPapers = filter
    ? filteredPapers
    : filteredPapers.slice(0, 3);

displayPapers.forEach(paper => {

        const card =
            document.createElement("div");

        card.className = "paper-card";

        const icon =
            document.createElement("i");

        icon.className = "fas fa-file-pdf";

        const heading =
            document.createElement("h3");

        heading.textContent =
            paper.subject || "General";

        const description =
            document.createElement("p");

        description.textContent =
            paper.title || "Untitled Question Paper";

        card.append(icon, heading, description);

        if (paper.pdf_url) {

            const actions =
                document.createElement("div");

            actions.className = "paper-actions";

            const preview =
                document.createElement("button");

            preview.type = "button";
            preview.textContent = "Preview PDF";

            preview.addEventListener("click", () => {
                previewQuestionPaper(paper.pdf_url);
            });

            const download =
                document.createElement("button");

            download.type = "button";
            download.textContent = "Download PDF";

            download.addEventListener("click", () => {
                downloadQuestionPaper(
                    paper.pdf_url,
                    paper.title
                );
            });

            actions.append(preview, download);

            card.appendChild(actions);

        } else {

            const unavailable =
                document.createElement("p");

            unavailable.textContent =
                "PDF link is not available.";

            card.appendChild(unavailable);

        }

        container.appendChild(card);

    });

}


// ==========================================
// 13. QUESTION PAPER SEARCH
// ==========================================

function initializePaperSearch() {

    const searchInput =
        document.getElementById("paper-search-input");

    if (!searchInput) return;

    searchInput.addEventListener("input", () => {

        renderQuestionPapers(searchInput.value);

    });

}


// ==========================================
// 14. QUESTION PAPER PREVIEW
// ==========================================

function previewQuestionPaper(url) {

    if (!url) {

        alert("Question Paper PDF URL not available.");
        return;
    }

    window.open(url, "_blank", "noopener,noreferrer");

}


// ==========================================
// 15. QUESTION PAPER DOWNLOAD
// ==========================================

async function downloadQuestionPaper(url, title) {

    if (!url) {

        alert("Question Paper PDF URL not available.");
        return;
    }

    try {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("PDF download failed.");
        }

        const blob = await response.blob();

        const blobUrl =
            URL.createObjectURL(blob);

        const link =
            document.createElement("a");

        link.href = blobUrl;

        link.download =
            (title || "question-paper")
                .replace(/[^a-z0-9_-]/gi, "_") +
            ".pdf";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(blobUrl);
        }, 1000);

    } catch (error) {

        console.error(
            "Question Paper Download Error:",
            error
        );

        // Fallback to opening the actual PDF URL.
        window.open(
            url,
            "_blank",
            "noopener,noreferrer"
        );

    }

}


// ==========================================
// 16. HEADER EFFECT
// ==========================================

window.addEventListener("scroll", () => {

    const header =
        document.querySelector("header");

    if (!header) return;

    if (window.scrollY > 50) {

        header.style.background =
            "rgba(15,23,42,.98)";

        header.style.boxShadow =
            "0 5px 20px rgba(0,0,0,.3)";

    } else {

        header.style.background =
            "rgba(15,23,42,.95)";

        header.style.boxShadow =
            "none";

    }

});


// ==========================================
// 17. SUBJECT CARD EFFECT
// ==========================================

document.querySelectorAll(".subject-card")
    .forEach(card => {

        card.addEventListener("mouseenter", () => {

            card.style.boxShadow =
                "0 10px 30px rgba(96,165,250,.4)";

        });

        card.addEventListener("mouseleave", () => {

            card.style.boxShadow = "none";

        });

    });


// ==========================================
// 18. MAKE FUNCTIONS AVAILABLE
// ==========================================

window.logoutUser = logoutUser;
window.showNotes = showNotes;
window.loadNotes = loadNotes;
window.loadLiveStats = loadLiveStats;
window.previewNote = previewNote;
window.downloadNote = downloadNote;

window.loadQuestionPapers = loadQuestionPapers;
window.renderQuestionPapers = renderQuestionPapers;
window.previewQuestionPaper = previewQuestionPaper;
window.downloadQuestionPaper = downloadQuestionPaper;

window.requireLoginForUpload =
    requireLoginForUpload;


// ==========================================
// 19. PAGE INITIALIZATION
// ==========================================

window.addEventListener("load", async () => {

    console.log(
        "EduShare AI Connected To Supabase"
    );

    initializeSearch();

    initializePaperSearch();

    await Promise.all([
        loadNotes(),
        loadLiveStats(),
        loadQuestionPapers()
    ]);

    // Refresh live statistics every 30 seconds

    setInterval(() => {

        loadLiveStats();

    }, 30000);

});


async function askEduShareAI(message) {

    const chatMessages = document.getElementById("chatMessages");

    try {

        const { data, error } = await supabase.functions.invoke(
            "ai-assistant",
            {
                body: {
                    message: message
                }
            }
        );

        if (error) throw error;

        if (!data || !data.success) {
            throw new Error(data?.error || "AI unavailable");
        }

        return data.reply;

    } catch (error) {

        console.error("EduShare AI Error:", error);

        return "Sorry! AI is busy right now. Please try again.";

    }
}
