const STORAGE_KEY = "students.v1";

const DEFAULT_STUDENTS = [
  { id: "1", name: "Sokha", age: 20, gender: "Female" },
  { id: "2", name: "Dara", age: 21, gender: "Male" },
  { id: "3", name: "Bopha", age: 19, gender: "Female" },
  { id: "4", name: "Rith", age: 22, gender: "Male" },
  { id: "5", name: "Chann", age: 20, gender: "Male" },
  { id: "6", name: "Srey", age: 21, gender: "Female" },
  { id: "7", name: "Vichea", age: 22, gender: "Male" },
  { id: "8", name: "Kosal", age: 23, gender: "Male" },
  { id: "9", name: "Maly", age: 19, gender: "Female" },
  { id: "10", name: "Pisey", age: 20, gender: "Female" },
  { id: "11", name: "Narith", age: 21, gender: "Male" },
  { id: "12", name: "Sothea", age: 22, gender: "Female" },
  { id: "13", name: "Ratha", age: 20, gender: "Male" },
  { id: "14", name: "Leakhena", age: 19, gender: "Female" },
  { id: "15", name: "Chantha", age: 21, gender: "Female" },
  { id: "16", name: "Sophea", age: 23, gender: "Female" },
  { id: "17", name: "Ratanak", age: 22, gender: "Male" },
  { id: "18", name: "Dalin", age: 20, gender: "Female" },
  { id: "19", name: "Sovann", age: 21, gender: "Male" },
  { id: "20", name: "Kolab", age: 19, gender: "Female" },
];

const EDIT_ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M15.5 2.1 13.9.5a1.7 1.7 0 0 0-2.4 0L6 6l-.7 3.3L8.6 8.6 14 3.1c.7-.6.7-1.6.1-2.2zM1 3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V8.5l-1.5 1.5V13.5h-9v-9H6L7.500 3z"/></svg>';
const DELETE_ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 1h5l.5 1H14v1.500H2V2h3zM3 5h10l-.7 9.200a1 1 0 0 1-1 .8H4.700a1 1 0 0 1-1-.8z"/></svg>';

function $(id) {
  return document.getElementById(id);
}

let students = loadStudents();
let editingId = null;
let pendingDeleteId = null;
let msgTimer = null;

function loadStudents() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch (e) {}
  return DEFAULT_STUDENTS.map((s) => ({ ...s }));
}

function saveStudents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } catch (e) {}
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function showMessage(text, type) {
  const box = $("msg");
  box.textContent = text;
  box.className = "msg full " + type;
  box.hidden = false;
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => {
    box.hidden = true;
  }, 3000);
}

function clearErrors() {
  document
    .querySelectorAll(".is-invalid")
    .forEach((el) => el.classList.remove("is-invalid"));
}

function resetForm() {
  editingId = null;
  $("form").reset();
  $("sid").disabled = false;
  $("submitBtn").textContent = "Add Student";
  $("cancelBtn").hidden = true;
  clearErrors();
}

function renderTable() {
  const query = $("search").value.trim().toLowerCase();
  const filtered = students.filter((s) =>
    [s.id, s.name, s.age, s.gender].join(" ").toLowerCase().includes(query),
  );

  $("count").textContent = `${filtered.length} of ${students.length} students`;

  $("rows").innerHTML = filtered
    .map((s) => {
      const id = escapeHtml(s.id);
      const name = escapeHtml(s.name);
      const age = escapeHtml(s.age);
      const gender = escapeHtml(s.gender);

      const actions =
        pendingDeleteId === s.id ?
          `<span class="sure">Delete?</span>
             <button class="btn btn-danger btn-sm" data-act="yes" data-id="${id}">Yes</button>
             <button class="btn btn-secondary btn-sm" data-act="no">No</button>`
        : `<button class="btn btn-success btn-sm" data-act="edit" data-id="${id}" aria-label="Edit ${name}" title="Edit">${EDIT_ICON}</button>
             <button class="btn btn-success btn-sm" data-act="del" data-id="${id}" aria-label="Delete ${name}" title="Delete">${DELETE_ICON}</button>`;

      return `
        <tr class="${editingId === s.id ? "editing" : ""}">
          <td>${id}</td>
          <td>${name}</td>
          <td>${age}</td>
          <td>${gender}</td>
          <td class="actions">${actions}</td>
        </tr>`;
    })
    .join("");

  $("empty").hidden = filtered.length > 0;
}

function validateForm(id, name, age, gender) {
  if (!id) return { msg: "Enter a student ID.", field: "sid" };
  if (editingId === null && students.some((s) => s.id === id)) {
    return { msg: `ID ${id} is already used.`, field: "sid" };
  }
  if (!name) return { msg: "Enter the student name.", field: "sname" };
  if (!Number.isInteger(age) || age < 1 || age > 120) {
    return { msg: "Enter an age between 1 and 120.", field: "sage" };
  }
  if (!gender) return { msg: "Select a gender.", field: "sgender" };
  return null;
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = $("sid").value.trim();
  const name = $("sname").value.trim();
  const age = Number($("sage").value);
  const gender = $("sgender").value;

  clearErrors();
  const err = validateForm(id, name, age, gender);
  if (err) {
    const field = $(err.field);
    field.classList.add("is-invalid");
    field.focus();
    showMessage(err.msg, "err");
    return;
  }

  if (editingId !== null) {
    const student = students.find((s) => s.id === editingId);
    if (student) Object.assign(student, { name, age, gender });
    showMessage(`Updated ${name}.`, "ok");
  } else {
    students.push({ id, name, age, gender });
    showMessage(`Added ${name}.`, "ok");
  }

  saveStudents();
  resetForm();
  renderTable();
});

$("cancelBtn").addEventListener("click", () => {
  resetForm();
  renderTable();
});

$("search").addEventListener("input", renderTable);

$("rows").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const id = btn.dataset.id;
  const act = btn.dataset.act;

  if (act === "edit") {
    const student = students.find((s) => s.id === id);
    if (!student) return;
    pendingDeleteId = null;
    editingId = id;

    $("sid").value = student.id;
    $("sid").disabled = true;
    $("sname").value = student.name;
    $("sage").value = student.age;
    $("sgender").value = student.gender;

    $("submitBtn").textContent = "Update Student";
    $("cancelBtn").hidden = false;

    renderTable();
    $("form").scrollIntoView({ behavior: "smooth", block: "center" });
    $("sname").focus({ preventScroll: true });
  } else if (act === "del") {
    pendingDeleteId = id;
    renderTable();
  } else if (act === "no") {
    pendingDeleteId = null;
    renderTable();
  } else if (act === "yes") {
    const target = students.find((s) => s.id === id);
    students = students.filter((s) => s.id !== id);
    pendingDeleteId = null;
    if (editingId === id) resetForm();
    saveStudents();
    renderTable();
    if (target) showMessage(`Deleted ${target.name}.`, "ok");
  }
});

renderTable();
