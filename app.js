const form = document.querySelector("#chatForm");
const promptBox = document.querySelector("#prompt");
const messagesEl = document.querySelector("#messages");
const welcome = document.querySelector("#welcome");
const typing = document.querySelector("#typing");
const sendBtn = document.querySelector("#sendBtn");
const sidebar = document.querySelector("#sidebar");
const modeTitle = document.querySelector("#modeTitle");

let history = [];
let mode = "chat";

function addMessage(role, text, images = []) {
  welcome.classList.add("hidden");
  const row = document.createElement("div");
  row.className = `message ${role}`;
  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = role === "assistant" ? "F" : "T";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  for (const src of images) {
    const img = document.createElement("img");
    img.className = "generated";
    img.src = src;
    img.alt = "Imagen generada por FENIX AI";
    img.loading = "lazy";
    bubble.appendChild(img);
  }
  row.append(avatar, bubble);
  messagesEl.appendChild(row);
  document.querySelector("#conversation").scrollTop = document.querySelector("#conversation").scrollHeight;
}

async function sendMessage(text) {
  const content = mode === "roblox"
    ? `Estoy trabajando en Roblox Studio. Ayúdame con esto y usa Luau cuando corresponda: ${text}`
    : text;

  history.push({ role: "user", content });
  addMessage("user", text);
  promptBox.value = "";
  promptBox.style.height = "auto";
  sendBtn.disabled = true;
  typing.classList.remove("hidden");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Error al conectar con FENIX AI.");
    const answer = data.text || "No recibí una respuesta.";
    history.push({ role: "assistant", content: answer });
    addMessage("assistant", answer, data.images || []);
  } catch (error) {
    history.pop();
    addMessage("assistant", `No pude responder: ${error.message}`);
  } finally {
    typing.classList.add("hidden");
    sendBtn.disabled = false;
    promptBox.focus();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = promptBox.value.trim();
  if (text && !sendBtn.disabled) sendMessage(text);
});

promptBox.addEventListener("input", () => {
  promptBox.style.height = "auto";
  promptBox.style.height = `${Math.min(promptBox.scrollHeight, 150)}px`;
});
promptBox.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    promptBox.value = button.dataset.prompt;
    form.requestSubmit();
  });
});

document.querySelectorAll("[data-mode]").forEach((button) => {
  button.addEventListener("click", () => {
    mode = button.dataset.mode;
    document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("active", b === button));
    modeTitle.textContent = mode === "roblox" ? "Ayuda con Roblox" : "Chat inteligente";
    sidebar.classList.remove("open");
    promptBox.placeholder = mode === "roblox" ? "Describe tu sistema o pega tu script de Roblox..." : "Pregúntale algo a FENIX AI...";
  });
});

document.querySelector("#newChat").addEventListener("click", () => {
  history = [];
  messagesEl.replaceChildren();
  welcome.classList.remove("hidden");
  sidebar.classList.remove("open");
});
document.querySelector("#menuBtn").addEventListener("click", () => sidebar.classList.toggle("open"));
