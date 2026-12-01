
/* =================================
   LEVEL UP - JAVASCRIPT
================================= */

// =================================
// 1. LOCAL STORAGE
// =================================

const STORAGE_KEYS = {
    tasks: "levelup_tasks",
    journals: "levelup_journals"
};

function loadData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Gagal membaca data:", error);
        return [];
    }
}

function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        alert("Penyimpanan gagal. Periksa ruang penyimpanan browser.");
        console.error(error);
        return false;
    }
}


// =================================
// 2. DATA WEBSITE
// =================================

let tasks = loadData(STORAGE_KEYS.tasks);
let journals = loadData(STORAGE_KEYS.journals);


// =================================
// 3. TANGGAL OTOMATIS
// =================================

function showDate() {
    const dateElement = document.getElementById("currentDate");

    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

showDate();


// =================================
// 4. NAVIGASI HALAMAN
// =================================

const navigationButtons = document.querySelectorAll(".nav-link");

const pageSections = document.querySelectorAll(".page-section");

const pageTitle = document.getElementById("pageTitle");

function openPage(pageName) {

    // Sembunyikan seluruh halaman
    pageSections.forEach(section => {
        section.classList.remove("active");
    });

    // Hilangkan status aktif dari semua menu
    navigationButtons.forEach(button => {
        button.classList.remove("active");
    });

    // Tampilkan halaman yang dipilih
    const selectedPage = document.getElementById(pageName);

    if (!selectedPage) return;

    selectedPage.classList.add("active");

    // Aktifkan menu
    const selectedButton = document.querySelector(
        `.nav-link[data-page="${pageName}"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("active");
        pageTitle.textContent =
            selectedButton.querySelector("span").textContent;
    }

    // Tutup sidebar di smartphone
    closeSidebar();

    // Kembali ke atas halaman
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Klik menu sidebar
navigationButtons.forEach(button => {

    button.addEventListener("click", () => {

        const pageName = button.dataset.page;

        openPage(pageName);

    });

});


// Tombol lihat semua
document.querySelectorAll("[data-go]").forEach(button => {

    button.addEventListener("click", () => {

        openPage(button.dataset.go);

    });

});



/* =================================
   5. SIDEBAR MOBILE
================================= */

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");
const sidebarOverlay = document.getElementById("sidebarOverlay");

function closeSidebar() {
    sidebar?.classList.remove("open");
    sidebarOverlay?.classList.remove("show");
}

function toggleSidebar() {
    sidebar?.classList.toggle("open");
    sidebarOverlay?.classList.toggle("show");
}

menuToggle?.addEventListener("click", toggleSidebar);

sidebarOverlay?.addEventListener("click", closeSidebar);


// =================================
// 6. DAILY ROUTINE
// =================================

const taskForm = document.getElementById("taskForm");

const taskInput = document.getElementById("taskInput");


// Tambah aktivitas baru
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskName = taskInput.value.trim();

    if (taskName === "") {
        alert("Silakan masukkan nama aktivitas!");
        return;
    }

    const newTask = {
        id: Date.now(),
        name: taskName,
        completed: false
    };

    tasks.push(newTask);

    if (!saveData(STORAGE_KEYS.tasks, tasks)) {
        tasks.pop();
        return;
    }

    taskInput.value = "";

    renderTasks();

    taskInput.focus();

});


// Menampilkan aktivitas
function renderTasks() {

    const routineContainer =
        document.getElementById("routineTasks");

    const dashboardContainer =
        document.getElementById("dashboardTasks");

    const counter =
        document.getElementById("routineCounter");


    routineContainer.innerHTML = "";

    dashboardContainer.innerHTML = "";


    // Counter
    counter.textContent = `${tasks.length} Tasks`;


    if (tasks.length === 0) {

        routineContainer.innerHTML = `
            <div class="empty-state">
                Belum ada aktivitas. Tambahkan kegiatan pertamamu!
            </div>
        `;

        dashboardContainer.innerHTML = `
            <div class="empty-state">
                Belum ada aktivitas. Mulai buat targetmu!
            </div>
        `;

    } else {

        tasks.forEach(task => {

            const taskElement = createTaskElement(task);

            routineContainer.appendChild(taskElement);

        });


        // Tampilkan maksimal 5 aktivitas di dashboard
        tasks.slice(0, 5).forEach(task => {

            const taskElement = createTaskElement(task);

            dashboardContainer.appendChild(taskElement);

        });

    }

    updateStatistics();

}


// Membuat elemen aktivitas
function createTaskElement(task) {

    const container = document.createElement("div");

    container.className = "task-item";

    if (task.completed) {
        container.classList.add("completed");
    }


    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";

    checkbox.checked = task.completed;

    checkbox.setAttribute("aria-label", "Tandai aktivitas selesai");


    const name = document.createElement("span");

    name.className = "task-name";

    name.textContent = task.name;


    const deleteButton = document.createElement("button");

    deleteButton.className = "delete-task";

    deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';

    deleteButton.setAttribute("aria-label", "Hapus aktivitas");


    // Tandai aktivitas selesai
    checkbox.addEventListener("change", () => {

        const target = tasks.find(item => item.id === task.id);

        if (!target) return;

        target.completed = checkbox.checked;

        if (!saveData(STORAGE_KEYS.tasks, tasks)) {
            target.completed = !checkbox.checked;
            return;
        }

        renderTasks();

    });


    // Hapus aktivitas
    deleteButton.addEventListener("click", () => {

        const confirmation = confirm(
            "Apakah kamu yakin ingin menghapus aktivitas ini?"
        );

        if (!confirmation) return;

        const previousTasks = tasks;

        tasks = tasks.filter(item => item.id !== task.id);

        if (!saveData(STORAGE_KEYS.tasks, tasks)) {
            tasks = previousTasks;
            return;
        }

        renderTasks();

    });


    container.appendChild(checkbox);

    container.appendChild(name);

    container.appendChild(deleteButton);


    return container;

}


// =================================
// 7. STATISTIK DASHBOARD
// =================================

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("taskProgress").textContent =
        progress + "%";

    document.getElementById("totalJournal").textContent =
        journals.length;


    // Update lingkaran progress
    const circle = document.getElementById("progressCircle");

    const degrees = progress * 3.6;

    circle.style.background = `
        conic-gradient(
            #222 ${degrees}deg,
            #ededed ${degrees}deg
        )
    `;

    document.getElementById("circleProgress").textContent =
        progress + "%";

}


// =================================
// 8. JOURNAL
// =================================

const journalForm = document.getElementById("journalForm");

const journalTitle = document.getElementById("journalTitle");

const journalContent = document.getElementById("journalContent");


// Menambahkan jurnal
journalForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = journalTitle.value.trim();

    const content = journalContent.value.trim();

    if (!title || !content) {
        alert("Judul dan isi jurnal harus diisi!");
        return;
    }


    const newJournal = {
        id: Date.now(),
        title: title,
        content: content,
        date: new Date().toLocaleString("id-ID", {
            dateStyle: "long",
            timeStyle: "short"
        })
    };


    journals.unshift(newJournal);

    if (!saveData(STORAGE_KEYS.journals, journals)) {
        journals.shift();
        return;
    }


    journalForm.reset();

    renderJournals();

    alert("Catatan berhasil disimpan!");

});


// Menampilkan jurnal
function renderJournals() {

    const journalList = document.getElementById("journalList");

    journalList.innerHTML = "";


    if (journals.length === 0) {

        journalList.innerHTML = `
            <div class="empty-state">
                Belum ada catatan pribadi.
            </div>
        `;

    }


    journals.forEach(journal => {

        const entry = document.createElement("article");

        entry.className = "journal-entry";


        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-journal";

        deleteButton.innerHTML =
            '<i class="fa-solid fa-trash"></i>';

        deleteButton.setAttribute("aria-label", "Hapus jurnal");


        const title = document.createElement("h4");

        title.textContent = journal.title;


        const content = document.createElement("p");

        content.textContent = journal.content;


        const date = document.createElement("small");

        date.textContent = journal.date;


        deleteButton.addEventListener("click", () => {

            const confirmation = confirm(
                "Hapus catatan jurnal ini?"
            );

            if (!confirmation) return;

            const previousJournals = journals;

            journals = journals.filter(
                item => item.id !== journal.id
            );

            if (!saveData(STORAGE_KEYS.journals, journals)) {
                journals = previousJournals;
                return;
            }

            renderJournals();

            updateStatistics();

        });


        entry.appendChild(deleteButton);

        entry.appendChild(title);

        entry.appendChild(content);

        entry.appendChild(date);


        journalList.appendChild(entry);

    });


    updateStatistics();

}


// =================================
// 9. INITIALIZATION
// =================================

// Jalankan fungsi ketika website dibuka

renderTasks();

renderJournals();

updateStatistics();

console.log("LEVEL UP berhasil dijalankan!");



/* =================================
   10. PUSAT KEBUGARAN
================================= */

const FITNESS_STORAGE_KEY = "levelup_fitness_history";

let fitnessHistory = loadData(FITNESS_STORAGE_KEY);
let completedExercises = [];

const fitnessExercises = [
    {
        id: "pushup",
        name: "Tekan Tubuh (Push-up)",
        icon: "fa-hand-fist",
        target: "10 kali",
        description: "Melatih otot dada, bahu, dan lengan.",
        instruction: "Jaga tubuh tetap lurus dan turunkan dada secara perlahan."
    },
    {
        id: "situp",
        name: "Duduk-Bangun (Sit-up)",
        icon: "fa-person",
        target: "15 kali",
        description: "Melatih kekuatan otot perut.",
        instruction: "Lakukan gerakan perlahan dan jangan menarik leher."
    },
    {
        id: "squat",
        name: "Jongkok (Squat)",
        icon: "fa-person-walking",
        target: "15 kali",
        description: "Melatih otot paha dan bokong.",
        instruction: "Tekuk lutut dan dorong pinggul ke belakang."
    },
    {
        id: "plank",
        name: "Tahan Posisi Papan (Plank)",
        icon: "fa-stop",
        target: "30 detik",
        description: "Melatih kekuatan otot inti tubuh.",
        instruction: "Pertahankan tubuh tetap lurus."
    },
    {
        id: "jumpingjack",
        name: "Lompat Buka-Tutup (Jumping Jack)",
        icon: "fa-person-running",
        target: "20 kali",
        description: "Melatih kebugaran dan koordinasi tubuh.",
        instruction: "Lompat sambil membuka kaki dan mengangkat tangan."
    }
];

// Menampilkan kartu gerakan
function renderExerciseCards() {
    const container = document.getElementById("exerciseGrid");

    if (!container) return;

    container.innerHTML = "";

    fitnessExercises.forEach(exercise => {
        const card = document.createElement("div");
        card.className = "exercise-card";

        const icon = document.createElement("div");
        icon.className = "exercise-icon";
        icon.innerHTML = `<i class="fa-solid ${exercise.icon}"></i>`;

        const title = document.createElement("h3");
        title.textContent = exercise.name;

        const description = document.createElement("p");
        description.textContent = exercise.description;

        const target = document.createElement("span");
        target.className = "exercise-target";
        target.textContent = `Target: ${exercise.target}`;

        card.append(icon, title, description, target);
        container.appendChild(card);
    });
}

// Menampilkan daftar latihan
function renderFitnessChecklist() {
    const container = document.getElementById("fitnessChecklist");

    if (!container) return;

    container.innerHTML = "";

    fitnessExercises.forEach(exercise => {
        const item = document.createElement("div");
        item.className = "fitness-check-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = `fitness-${exercise.id}`;
        checkbox.checked = completedExercises.includes(exercise.id);

        const label = document.createElement("label");
        label.htmlFor = checkbox.id;
        label.textContent = exercise.name;

        const detail = document.createElement("small");
        detail.textContent =
            `${exercise.target} • ${exercise.instruction}`;

        label.appendChild(detail);

        if (checkbox.checked) {
            item.classList.add("done");
        }

        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                if (!completedExercises.includes(exercise.id)) {
                    completedExercises.push(exercise.id);
                }
            } else {
                completedExercises = completedExercises.filter(
                    id => id !== exercise.id
                );
            }

            renderFitnessChecklist();
        });

        item.append(checkbox, label);
        container.appendChild(item);
    });

    updateFitnessProgress();
}

// Memperbarui kemajuan latihan
function updateFitnessProgress() {
    const total = fitnessExercises.length;
    const completed = completedExercises.length;
    const percentage = Math.round((completed / total) * 100);

    document.getElementById("fitnessCounter").textContent =
        `${completed} / ${total} Selesai`;

    document.getElementById("fitnessProgressText").textContent =
        `${percentage}%`;

    document.getElementById("fitnessProgressBar").style.width =
        `${percentage}%`;

    document.getElementById("saveFitnessButton").disabled =
        completed !== total;
}

// Menyimpan hasil latihan
document.getElementById("saveFitnessButton").addEventListener("click", () => {

    if (completedExercises.length !== fitnessExercises.length) {
        alert("Selesaikan semua gerakan terlebih dahulu!");
        return;
    }

    const today = new Date();

    const newSession = {
        id: Date.now(),
        date: today.toISOString(),

        dateLabel: today.toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }),

        exercises: [...completedExercises],
        totalExercises: completedExercises.length,
        duration: 15
    };

    fitnessHistory.unshift(newSession);

    if (!saveData(FITNESS_STORAGE_KEY, fitnessHistory)) {
        fitnessHistory.shift();
        return;
    }

    completedExercises = [];

    renderFitnessChecklist();
    renderFitnessHistory();
    updateFitnessStatistics();

    alert("Selamat! Hasil latihan berhasil disimpan.");
});

// Statistik latihan
function updateFitnessStatistics() {
    const totalSessions = fitnessHistory.length;

    const totalExercises = fitnessHistory.reduce(
        (total, session) => total + session.totalExercises,
        0
    );

    const totalMinutes = fitnessHistory.reduce(
        (total, session) => total + session.duration,
        0
    );

    document.getElementById("fitnessTotalSessions").textContent =
        totalSessions;

    document.getElementById("fitnessTotalExercises").textContent =
        totalExercises;

    document.getElementById("fitnessTotalMinutes").textContent =
        totalMinutes;

    document.getElementById("fitnessLastDate").textContent =
        fitnessHistory.length > 0
            ? fitnessHistory[0].dateLabel
            : "-";
}

// Menampilkan riwayat latihan
function renderFitnessHistory() {
    const container = document.getElementById("fitnessHistory");

    if (!container) return;

    container.innerHTML = "";

    if (fitnessHistory.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent =
            "Belum ada riwayat latihan. Ayo mulai berolahraga!";

        container.appendChild(empty);
        return;
    }

    fitnessHistory.forEach(session => {
        const item = document.createElement("div");
        item.className = "fitness-history-item";

        const information = document.createElement("div");

        const title = document.createElement("h4");
        title.textContent = "Latihan Kebugaran";

        const description = document.createElement("p");
        description.textContent =
            `${session.dateLabel} • ${session.duration} menit • ${session.totalExercises} gerakan`;

        information.append(title, description);

        const badge = document.createElement("span");
        badge.className = "fitness-history-badge";
        badge.textContent = "Selesai";

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-fitness-history";
        deleteButton.innerHTML =
            '<i class="fa-solid fa-trash"></i>';

        deleteButton.setAttribute(
            "aria-label",
            "Hapus riwayat latihan"
        );

        deleteButton.addEventListener("click", () => {
            if (!confirm("Hapus riwayat latihan ini?")) return;

            const previousHistory = fitnessHistory;

            fitnessHistory = fitnessHistory.filter(
                history => history.id !== session.id
            );

            if (!saveData(FITNESS_STORAGE_KEY, fitnessHistory)) {
                fitnessHistory = previousHistory;
                return;
            }

            renderFitnessHistory();
            updateFitnessStatistics();
        });

        item.append(information, badge, deleteButton);
        container.appendChild(item);
    });
}


/* =================================
   11. PENGHITUNG WAKTU OLAHRAGA
================================= */

const TIMER_START_SECONDS = 15 * 60;

let timerRemaining = TIMER_START_SECONDS;
let timerInterval = null;

const timerDisplay = document.getElementById("fitnessTimer");

const startTimerButton = document.getElementById("startTimer");
const pauseTimerButton = document.getElementById("pauseTimer");
const resetTimerButton = document.getElementById("resetTimer");

function updateTimerDisplay() {
    const minutes = Math.floor(timerRemaining / 60);
    const seconds = timerRemaining % 60;

    timerDisplay.textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function startFitnessTimer() {
    if (timerInterval !== null || timerRemaining <= 0) return;

    timerInterval = setInterval(() => {
        timerRemaining--;

        updateTimerDisplay();

        if (timerRemaining <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;

            alert(
                "Waktu latihan selesai! Jangan lupa lakukan pendinginan."
            );
        }
    }, 1000);
}

function pauseFitnessTimer() {
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function resetFitnessTimer() {
    pauseFitnessTimer();

    timerRemaining = TIMER_START_SECONDS;

    updateTimerDisplay();
}

startTimerButton.addEventListener("click", startFitnessTimer);
pauseTimerButton.addEventListener("click", pauseFitnessTimer);
resetTimerButton.addEventListener("click", resetFitnessTimer);


/* =================================
   12. MENJALANKAN PUSAT KEBUGARAN
================================= */

function initializeFitness() {
    renderExerciseCards();
    renderFitnessChecklist();
    renderFitnessHistory();
    updateFitnessStatistics();
    updateTimerDisplay();
}

initializeFitness();
