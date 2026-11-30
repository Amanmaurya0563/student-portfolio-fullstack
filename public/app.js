const heroName = document.querySelector("#heroName");
const aboutText = document.querySelector("#aboutText");
const skillsList = document.querySelector("#skillsList");
const projectGrid = document.querySelector("#projectGrid");
const contactForm = document.querySelector("#contactForm");
const formStatus = document.querySelector("#formStatus");
const sendButton = document.querySelector("#sendButton");
const navigation = document.querySelector("#navigation");
const menuToggle = document.querySelector("#menuToggle");

document.querySelector("#year").textContent = new Date().getFullYear();

async function loadPortfolio() {
  try {
    const response = await fetch("/api/portfolio");
    if (!response.ok) throw new Error("Could not load portfolio data.");
    const portfolio = await response.json();

    heroName.textContent = portfolio.name;
    aboutText.textContent = portfolio.about;

    skillsList.replaceChildren();
    portfolio.skills.forEach((skillName) => {
      const item = document.createElement("span");
      item.className = "skill";
      item.textContent = skillName;
      skillsList.appendChild(item);
    });

    projectGrid.replaceChildren();
    portfolio.projects.forEach((project) => {
      const card = document.createElement("article");
      card.className = "project-card";

      const tag = document.createElement("span");
      tag.className = "project-tag";
      tag.textContent = project.tag;

      const title = document.createElement("h3");
      title.textContent = project.title;

      const description = document.createElement("p");
      description.textContent = project.description;

      card.append(tag, title, description);
      projectGrid.appendChild(card);
    });
  } catch (error) {
    console.error(error);
    formStatus.textContent = "The page loaded, but portfolio data could not be fetched from the backend.";
  }
}

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  formStatus.textContent = "";
  sendButton.disabled = true;
  sendButton.textContent = "Sending...";

  const formData = new FormData(contactForm);
  const payload = {
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message")
  };

  try {
    const response = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Message could not be sent.");

    formStatus.textContent = "✓ " + result.message;
    contactForm.reset();
  } catch (error) {
    formStatus.textContent = error.message;
  } finally {
    sendButton.disabled = false;
    sendButton.innerHTML = 'Send message <span>↗</span>';
  }
});

menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => navigation.classList.remove("open"));
});

loadPortfolio();
