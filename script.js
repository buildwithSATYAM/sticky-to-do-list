class StickyNoteTodo {
    constructor() {
        this.notes = JSON.parse(localStorage.getItem('stickyNotes')) || [];
        this.editingNoteId = null;
        this.init();
    }

    init() {
        this.renderNotes();
        this.bindEvents();
    }

    bindEvents() {
        // Add note button
        document.getElementById('addNoteBtn').addEventListener('click', () => {
            this.openModal();
        });

        // Modal events
        document.getElementById('noteForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveNote();
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.closeModal();
        });

        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('noteModal');
            if (e.target === modal) {
                this.closeModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.openModal();
            }
        });
    }

    openModal(noteId = null) {
        const modal = document.getElementById('noteModal');
        const modalTitle = document.getElementById('modalTitle');
        const form = document.getElementById('noteForm');
        
        this.editingNoteId = noteId;
        
        if (noteId) {
            modalTitle.textContent = 'Edit Todo';
            const note = this.notes.find(n => n.id === noteId);
            if (note) {
                document.getElementById('noteTitle').value = note.title;
                document.getElementById('noteContent').value = note.content;
                document.getElementById('notePriority').value = note.priority;
                document.getElementById('noteColor').value = note.color;
            }
        } else {
            modalTitle.textContent = 'Add New Todo';
            form.reset();
            document.getElementById('notePriority').value = 'medium';
            document.getElementById('noteColor').value = 'yellow';
        }
        
        modal.style.display = 'block';
        document.getElementById('noteTitle').focus();
    }

    closeModal() {
        document.getElementById('noteModal').style.display = 'none';
        this.editingNoteId = null;
    }

    saveNote() {
        const title = document.getElementById('noteTitle').value.trim();
        const content = document.getElementById('noteContent').value.trim();
        const priority = document.getElementById('notePriority').value;
        const color = document.getElementById('noteColor').value;

        if (!title) {
            alert('Please enter a title for your todo.');
            return;
        }

        const noteData = {
            title,
            content,
            priority,
            color,
            completed: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (this.editingNoteId) {
            // Update existing note
            const noteIndex = this.notes.findIndex(n => n.id === this.editingNoteId);
            if (noteIndex !== -1) {
                this.notes[noteIndex] = {
                    ...this.notes[noteIndex],
                    ...noteData,
                    id: this.editingNoteId
                };
            }
        } else {
            // Add new note
            noteData.id = Date.now().toString();
            this.notes.unshift(noteData);
        }

        this.saveToStorage();
        this.renderNotes();
        this.closeModal();
    }

    deleteNote(noteId) {
        if (confirm('Are you sure you want to delete this todo?')) {
            this.notes = this.notes.filter(note => note.id !== noteId);
            this.saveToStorage();
            this.renderNotes();
        }
    }

    toggleComplete(noteId) {
        const note = this.notes.find(n => n.id === noteId);
        if (note) {
            note.completed = !note.completed;
            note.updatedAt = new Date().toISOString();
            this.saveToStorage();
            this.renderNotes();
        }
    }

    editNote(noteId) {
        this.openModal(noteId);
    }

    renderNotes() {
        const container = document.getElementById('notesContainer');
        
        if (this.notes.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; color: white; padding: 40px;">
                    <h3>No todos yet!</h3>
                    <p>Click the "Add New Note" button to create your first sticky note todo.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.notes.map(note => this.createNoteHTML(note)).join('');
        
        // Bind events for each note
        this.bindNoteEvents();
        
        // Initialize drag and drop
        this.initDragAndDrop();
    }

    createNoteHTML(note) {
        const createdDate = new Date(note.createdAt).toLocaleDateString();
        const priorityClass = `priority-${note.priority}`;
        const completedClass = note.completed ? 'completed' : '';
        
        return `
            <div class="sticky-note ${note.color} ${completedClass}" data-id="${note.id}" draggable="true">
                <div class="note-header">
                    <h3 class="note-title">${this.escapeHtml(note.title)}</h3>
                    <div class="note-actions">
                        <button class="note-btn" onclick="todoApp.editNote('${note.id}')" title="Edit">✏️</button>
                        <button class="note-btn" onclick="todoApp.toggleComplete('${note.id}')" title="${note.completed ? 'Mark as incomplete' : 'Mark as complete'}">
                            ${note.completed ? '↩️' : '✅'}
                        </button>
                        <button class="note-btn" onclick="todoApp.deleteNote('${note.id}')" title="Delete">🗑️</button>
                    </div>
                </div>
                <div class="note-content">${this.escapeHtml(note.content)}</div>
                <div class="note-footer">
                    <span class="note-priority ${priorityClass}">${note.priority}</span>
                    <span class="note-date">${createdDate}</span>
                </div>
            </div>
        `;
    }

    bindNoteEvents() {
        // Add click events for note actions
        document.querySelectorAll('.sticky-note').forEach(note => {
            note.addEventListener('click', (e) => {
                if (e.target.classList.contains('note-btn')) {
                    e.stopPropagation();
                }
            });
        });
    }

    initDragAndDrop() {
        const notes = document.querySelectorAll('.sticky-note');
        const container = document.getElementById('notesContainer');

        notes.forEach(note => {
            note.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', note.dataset.id);
                note.classList.add('dragging');
            });

            note.addEventListener('dragend', () => {
                note.classList.remove('dragging');
            });
        });

        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            container.classList.add('drag-over');
        });

        container.addEventListener('dragleave', () => {
            container.classList.remove('drag-over');
        });

        container.addEventListener('drop', (e) => {
            e.preventDefault();
            container.classList.remove('drag-over');
            
            const noteId = e.dataTransfer.getData('text/plain');
            const draggedNote = this.notes.find(n => n.id === noteId);
            
            if (draggedNote) {
                // Remove the note from its current position
                this.notes = this.notes.filter(n => n.id !== noteId);
                
                // Add it to the beginning (top of the list)
                this.notes.unshift(draggedNote);
                
                this.saveToStorage();
                this.renderNotes();
            }
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveToStorage() {
        localStorage.setItem('stickyNotes', JSON.stringify(this.notes));
    }

    // Utility methods
    clearAllNotes() {
        if (confirm('Are you sure you want to delete all todos? This action cannot be undone.')) {
            this.notes = [];
            this.saveToStorage();
            this.renderNotes();
        }
    }

    exportNotes() {
        const dataStr = JSON.stringify(this.notes, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'sticky-notes-backup.json';
        link.click();
        URL.revokeObjectURL(url);
    }

    importNotes(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedNotes = JSON.parse(e.target.result);
                if (Array.isArray(importedNotes)) {
                    this.notes = importedNotes;
                    this.saveToStorage();
                    this.renderNotes();
                    alert('Notes imported successfully!');
                } else {
                    alert('Invalid file format.');
                }
            } catch (error) {
                alert('Error importing notes. Please check the file format.');
            }
        };
        reader.readAsText(file);
    }
}

// Initialize the application
const todoApp = new StickyNoteTodo();

// Add some demo notes if no notes exist
if (todoApp.notes.length === 0) {
    const demoNotes = [
        {
            id: 'demo1',
            title: 'Welcome to Sticky Notes!',
            content: 'This is your first sticky note. You can edit, delete, or mark it as complete.',
            priority: 'high',
            color: 'yellow',
            completed: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 'demo2',
            title: 'Try Different Colors',
            content: 'Click the edit button to change the color of your sticky notes. There are 6 different colors to choose from!',
            priority: 'medium',
            color: 'pink',
            completed: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 'demo3',
            title: 'Drag and Drop',
            content: 'You can drag sticky notes around to reorder them. Try dragging this note!',
            priority: 'low',
            color: 'blue',
            completed: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }
    ];
    
    todoApp.notes = demoNotes;
    todoApp.saveToStorage();
    todoApp.renderNotes();
}
