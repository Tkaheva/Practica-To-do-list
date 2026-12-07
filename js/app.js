let notes = JSON.parse(localStorage.getItem('notes')) || [];
let currentEditId = null;

const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const notesList = document.getElementById('notesList');
const addNoteButton = document.getElementById('addNoteButton');
const updateNoteButton = document.getElementById('updateNoteButton');
const cancelEditButton = document.getElementById('cancelEditButton');

function saveNotes() {
    localStorage.setItem('notes', JSON.stringify(notes));
}

function renderNotes() {
    notesList.innerHTML = '';
    notes.forEach(note => {
        const noteElement = document.createElement('li');
        noteElement.className = 'note';
        if (note.id === currentEditId) {
            noteElement.classList.add('edit-mode');
        }
        if (note.completed) {
            noteElement.classList.add('completed');
        }

        noteElement.innerHTML = `
            <input type="checkbox" class="complete-checkbox" ${note.completed ? 'checked' : ''}>
            <div class="note-content-wrapper">
                <div class="note-header">
                    <h3 class="note-title">${escapeHTML(note.title)}</h3>
                    <div class="task-actions">
                        <button class="copyButton" title="Копировать"></button>
                        <button class="deleteButton" title="Удалить"></button>
                    </div>
                </div>
                <p class="note-content">${escapeHTML(note.content)}</p>
                <span class="task-time">${new Date(note.date).toLocaleString()}</span>
            </div>
        `;

        noteElement.querySelector('.deleteButton').addEventListener('click', (e) => {
            e.stopPropagation();
            deleteNote(note.id);
        });

        noteElement.querySelector('.copyButton').addEventListener('click', (e) => {
            e.stopPropagation();
            copyNoteToClipboard(note);
        });

        noteElement.querySelector('.complete-checkbox').addEventListener('change', (e) => {
            e.stopPropagation();
            toggleNoteComplete(note.id);
        });

        // Двойной клик для редактирования
        noteElement.addEventListener('dblclick', () => editNote(note.id));

        notesList.appendChild(noteElement);
    });
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function addNote() {
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();

    if (!title || !content) {
        showNotification('Заполните все поля!', 'error');
        noteTitle.focus();
        return;
    }

    notes.unshift({
        id: generateId(),
        title: title,
        content: content,
        date: new Date().toISOString(),
        completed: false
    });

    resetForm();
    saveNotes();
    renderNotes();
    showNotification('Заметка создана!');
}

function editNote(id) {
    const note = notes.find(note => note.id === id);
    if (!note) return;

    currentEditId = id;
    noteTitle.value = note.title;
    noteContent.value = note.content;

    addNoteButton.style.display = 'none';
    updateNoteButton.style.display = 'block';
    cancelEditButton.style.display = 'block';

    noteTitle.focus();
    renderNotes();
}

function updateNote() {
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();

    if (!title || !content) {
        showNotification('Заполните все поля!', 'error');
        return;
    }

    const noteIndex = notes.findIndex(note => note.id === currentEditId);
    if (noteIndex !== -1) {
        notes[noteIndex] = {
            ...notes[noteIndex],
            title: title,
            content: content,
            date: new Date().toISOString()
        };

        saveNotes();
        resetForm();
        renderNotes();
        showNotification('Заметка обновлена!');
    }
}

function toggleNoteComplete(id) {
    const noteIndex = notes.findIndex(note => note.id === id);
    if (noteIndex !== -1) {
        notes[noteIndex].completed = !notes[noteIndex].completed;
        saveNotes();
        renderNotes();
        showNotification(notes[noteIndex].completed ? 'Заметка выполнена!' : 'Заметка активна');
    }
}

function cancelEdit() {
    resetForm();
    renderNotes();
}

function resetForm() {
    currentEditId = null;
    noteTitle.value = '';
    noteContent.value = '';

    addNoteButton.style.display = 'block';
    updateNoteButton.style.display = 'none';
    cancelEditButton.style.display = 'none';
}

function deleteNote(id) {
    notes = notes.filter(note => note.id !== id);
    if (id === currentEditId) {
        resetForm();
    }
    saveNotes();
    renderNotes();
    showNotification('Заметка удалена!');
}

function copyNoteToClipboard(note) {
    const text = `Заголовок: ${note.title}\n\n${note.content}`;
    navigator.clipboard.writeText(text)
        .then(() => showNotification('Заметка скопирована!'))
        .catch(() => showNotification('Ошибка копирования', 'error'));
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type === 'error' ? 'error' : ''}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    notification.classList.add('show');
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Защита от XSS при выводе текста
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Обработчики событий
addNoteButton.addEventListener('click', addNote);
updateNoteButton.addEventListener('click', updateNote);
cancelEditButton.addEventListener('click', cancelEdit);

// Первоначальная загрузка
renderNotes();
