let tasks = JSON.parse(localStorage.getItem("cognitask_tasks")) || [];
let editingId = null;

const inquiryBtn = document.getElementById("inquiryBtn");
const inquiryModal = document.getElementById("inquiryModal");
const closeModalBtn = document.getElementById("closeModalBtn");

const urgency = document.getElementById("urgency");
const impact = document.getElementById("impact");
const consequence = document.getElementById("consequence");
const alignment = document.getElementById("alignment");
const effort = document.getElementById("effort");

const title = document.getElementById("title");
const saveBtn = document.getElementById("saveBtn");

const urgencyVal = document.getElementById("urgencyVal");
const impactVal = document.getElementById("impactVal");
const consequenceVal = document.getElementById("consequenceVal");
const alignmentVal = document.getElementById("alignmentVal");
const effortVal = document.getElementById("effortVal");

const activeTasks = document.getElementById("activeTasks");
const completedTasks = document.getElementById("completedTasks");
const mentalLoad = document.getElementById("mentalLoad");
const nextAction = document.getElementById("nextAction");
const reason = document.getElementById("reason");

function openModal(){
    inquiryModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
}

function closeModal(){
    inquiryModal.classList.add("hidden");
    document.body.classList.remove("modal-open");
}

inquiryBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);

inquiryModal.addEventListener("click", (e) => {
    if(e.target === inquiryModal) closeModal();
});

function scoreTask(task){
    return (
        (task.urgency * 4) +
        (task.impact * 3) +
        (task.consequence * 2) +
        (task.alignment * 2) -
        task.effort
    );
}

function updateSliderFill(slider){
    const percent = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;

    slider.style.background = `linear-gradient(
        to right,
        #2563eb 0%,
        #2563eb ${percent}%,
        #d1d5db ${percent}%,
        #d1d5db 100%
    )`;
}

function syncSliders(){
    urgencyVal.textContent = urgency.value;
    impactVal.textContent = impact.value;
    consequenceVal.textContent = consequence.value;
    alignmentVal.textContent = alignment.value;
    effortVal.textContent = effort.value;

    [urgency, impact, consequence, alignment, effort].forEach(updateSliderFill);
}

[urgency, impact, consequence, alignment, effort].forEach(slider => {
    slider.addEventListener("input", syncSliders);
});

function editTask(id){
    const task = tasks.find(t => t.id === id);
    if(!task) return;

    editingId = id;

    title.value = task.title;
    urgency.value = task.urgency;
    impact.value = task.impact;
    consequence.value = task.consequence;
    alignment.value = task.alignment;
    effort.value = task.effort;

    syncSliders();

    saveBtn.textContent = "Update Task";

    document.querySelector(".panel").scrollIntoView({ behavior: "smooth" });
}

saveBtn.addEventListener("click", () => {
    const titleValue = title.value.trim();
    if(!titleValue) return;

    if(editingId !== null){
        tasks = tasks.map(t => {
            if(t.id === editingId){
                return {
                    ...t,
                    title: titleValue,
                    urgency: Number(urgency.value),
                    impact: Number(impact.value),
                    consequence: Number(consequence.value),
                    alignment: Number(alignment.value),
                    effort: Number(effort.value)
                };
            }
            return t;
        });

        editingId = null;
        saveBtn.textContent = "Add Task";
    } else {
        tasks.push({
            id: Date.now(),
            title: titleValue,
            urgency: Number(urgency.value),
            impact: Number(impact.value),
            consequence: Number(consequence.value),
            alignment: Number(alignment.value),
            effort: Number(effort.value),
            status: "active"
        });
    }

    saveTasks();
    clearForm();
    render();
});

function clearForm(){
    title.value = "";
    urgency.value = 5;
    impact.value = 5;
    consequence.value = 5;
    alignment.value = 5;
    effort.value = 5;
    syncSliders();
    saveBtn.textContent = "Add Task";
}

function saveTasks(){
    localStorage.setItem("cognitask_tasks", JSON.stringify(tasks));
}

function completeTask(id){
    const task = tasks.find(t => t.id === id);
    if(task){
        task.status = "completed";
        saveTasks();
        render();
    }
}

function markIncomplete(id){
    const task = tasks.find(t => t.id === id);
    if(task){
        task.status = "active";
        saveTasks();
        render();
    }
}

function deleteTask(id){
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    render();
}

function render(){
    const active = tasks.filter(t => t.status === "active")
        .sort((a,b) => scoreTask(b) - scoreTask(a));

    const completed = tasks.filter(t => t.status === "completed")
        .sort((a,b) => scoreTask(b) - scoreTask(a));

    document.getElementById("activeList").innerHTML = "";
    document.getElementById("completedList").innerHTML = "";

    renderList(active, "activeList");
    renderList(completed, "completedList");

    activeTasks.textContent = active.length;
    completedTasks.textContent = completed.length;

    mentalLoad.textContent =
        active.length < 5 ? "Low" :
        active.length < 10 ? "Moderate" : "High";

    if(active.length){
        nextAction.textContent = active[0].title;
        reason.textContent = `Ranked #1 with score ${scoreTask(active[0])}`;
    } else {
        nextAction.textContent = "No active tasks.";
        reason.textContent = "";
    }
}

function renderList(list, target){
    const container = document.getElementById(target);

    list.forEach((task, index) => {
        const div = document.createElement("div");
        div.className = "task";

        div.innerHTML = `
            <div><b>#${index + 1} ${task.title}</b></div>
            <div>Score: ${scoreTask(task)}</div>
            <div class="actions">
                ${
                    task.status === "active"
                    ? `<button class="complete-btn" onclick="completeTask(${task.id})">Complete</button>`
                    : `<button class="incomplete-btn" onclick="markIncomplete(${task.id})">Restore</button>`
                }
                <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
                <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        `;

        container.appendChild(div);
    });
}

syncSliders();
render();