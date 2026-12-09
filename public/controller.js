const socket = io();
const statusEl = document.getElementById("connection");
const statusWrap = statusEl.parentElement;
const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");
const jumpButton = document.getElementById("jump");
const actionButton = document.getElementById("action");

const state = { x: 0, jump: false, action: false };
let pointerId = null;

socket.on("connect", () => {
  statusEl.textContent = "Connected to laptop";
  statusWrap.classList.add("connected");
});
socket.on("disconnect", () => {
  statusEl.textContent = "Disconnected — reconnecting…";
  statusWrap.classList.remove("connected");
});

function send() {
  if (socket.connected) socket.emit("controller-input", state);
}
function setStick(clientX, clientY) {
  const rect = joystick.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const max = rect.width * 0.30;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const length = Math.hypot(dx, dy);
  if (length > max) { dx = dx / length * max; dy = dy / length * max; }
  stick.style.transform = `translate(${dx}px, ${dy}px)`;
  state.x = Math.abs(dx) < 8 ? 0 : dx / max;
  send();
}
function resetStick() {
  pointerId = null;
  stick.style.transform = "translate(0px, 0px)";
  state.x = 0;
  send();
}
joystick.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  pointerId = e.pointerId;
  joystick.setPointerCapture(pointerId);
  setStick(e.clientX, e.clientY);
});
joystick.addEventListener("pointermove", (e) => {
  if (e.pointerId === pointerId) setStick(e.clientX, e.clientY);
});
joystick.addEventListener("pointerup", (e) => {
  if (e.pointerId === pointerId) resetStick();
});
joystick.addEventListener("pointercancel", resetStick);

function bindHold(button, key) {
  button.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    state[key] = true;
    send();
  });
  const release = () => { state[key] = false; send(); };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
}
bindHold(jumpButton, "jump");
bindHold(actionButton, "action");
window.addEventListener("blur", () => {
  state.x = 0; state.jump = false; state.action = false;
  stick.style.transform = "translate(0px, 0px)";
  send();
});
// Refresh the held state regularly so brief Wi-Fi hiccups recover quickly.
setInterval(send, 50);