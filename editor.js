"use strict";
const form = document.querySelector("#record"), fields = form.elements;
const choose = document.querySelector("#choose"), file = document.querySelector("#file");
const report = document.querySelector("#report"), download = document.querySelector("#download");
const preview = document.querySelector("#preview"), picture = preview.querySelector("img");
let photo, revision = 0, saved = false;
function options(index = -1) {
  choose.replaceChildren(new Option("Добавить медалиста", -1));
  medalists.forEach((p, i) => choose.add(new Option(p.name, i)));
  choose.value = index;
}
function render() {
  preview.querySelector("h3").textContent = fields.person.value || "Имя медалиста";
  preview.querySelector("b").textContent = fields.medal.selectedOptions[0].textContent;
  preview.querySelector("small").textContent = fields.date.value ?
    new Date(fields.date.value + "T12:00:00").toLocaleDateString("ru-RU",{dateStyle:"long"}) : "Дата вручения";
  preview.querySelector("p").textContent = fields.story.value;
  picture.hidden = !photo;
  if (photo) picture.src = photo.startsWith("data:") ? photo : "assets/" + photo;
}
function selectRecord() {
  revision++;
  const p = medalists[choose.value];
  fields.person.value = p?.name || "";
  fields.medal.value = p?.medal || "joslin";
  fields.date.value = p?.date || "";
  fields.story.value = p?.story || "";
  file.value = "";
  photo = p?.photo || "";
  file.required = !photo;
  file.setCustomValidity("");
  report.textContent = "";
  download.disabled = !saved;
  render();
}
choose.onchange = selectRecord;
form.oninput = () => {
  report.textContent = "";
  download.disabled = true;
  render();
};
file.onchange = async () => {
  const id = ++revision, f = file.files[0];
  photo = medalists[choose.value]?.photo || "";
  file.setCustomValidity("");
  if (!f) return render();
  file.setCustomValidity("Дождитесь загрузки фото");
  try {
    if (!["image/jpeg","image/png","image/webp"].includes(f.type)) throw Error();
    const bitmap = await createImageBitmap(f);
    if (revision !== id) {bitmap.close();return;}
    const canvas = document.createElement("canvas");
    const ratio = Math.min(1, 1500/Math.max(bitmap.width,bitmap.height));
    canvas.width = Math.max(1,Math.round(bitmap.width*ratio));
    canvas.height = Math.max(1,Math.round(bitmap.height*ratio));
    canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);
    bitmap.close();
    photo = canvas.toDataURL("image/webp",0.86);
    file.setCustomValidity("");
    render();
  } catch {
    if (revision !== id) return;
    file.setCustomValidity("Выберите фотографию JPEG, PNG или WebP");
    file.reportValidity();
  }
};
form.onsubmit = e => {
  e.preventDefault();
  const index = +choose.value < 0 ? medalists.length : +choose.value;
  const name = fields.person.value.trim(), story = fields.story.value.trim();
  if (!name || !story || !photo) {report.textContent = "Заполните все поля";return;}
  if (medalists.some((p,i)=> i!==index && p.name === name && p.medal === fields.medal.value)) {
    report.textContent = "Карточка уже есть в подборке. Выберите её в списке для редактирования.";
    return;
  }
  medalists[index] = {...medalists[index], name, story, photo, date:fields.date.value, medal:fields.medal.value};
  saved = true;
  options(index);
  selectRecord();
  report.textContent = "Сохранено в этой вкладке. Карточек в подборке — " + medalists.length + ".";
};
download.onclick = () => {
  const a = document.createElement("a");
  const content = "const medalists = " + JSON.stringify(medalists,null,2) + ";\n";
  a.href = URL.createObjectURL(new Blob([content],{type:"text/javascript;charset=utf-8"}));
  a.download = "medalists.js";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
};
options();
selectRecord();
