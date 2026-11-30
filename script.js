const cameraInput = document.getElementById("camera-input");
const galleryInput = document.getElementById("gallery-input");
const preview = document.getElementById("preview");
const checkBtn = document.getElementById("check-btn");

let selectedFile = null;

function handlePhoto(event) {
  const file = event.target.files[0];
  if (!file) return; // the user cancelled, so do nothing

  selectedFile = file;
  preview.src = URL.createObjectURL(file);
  preview.hidden = false;
  checkBtn.disabled = false;
}

cameraInput.addEventListener("change", handlePhoto);
galleryInput.addEventListener("change", handlePhoto);

checkBtn.addEventListener("click", () => {
  alert("Photo ready: " + selectedFile.name);
});