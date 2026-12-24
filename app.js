
// State
let boards = [];

// Elements
const boardInput = document.getElementById('boardInput');
const addBoardBtn = document.getElementById('addBoardBtn');
const boardsContainer = document.getElementById('boardsContainer');

// Init
document.addEventListener('DOMContentLoaded', init);

function init() {
    loadData();
    render();
    
    addBoardBtn.addEventListener('click', createBoard);
    boardInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') createBoard();
    });
}

function loadData() {
    const data = localStorage.getItem('minimalTodoData_v1');
    if (data) {
        boards = JSON.parse(data);
    }
}

function saveData() {
    localStorage.setItem('minimalTodoData_v1', JSON.stringify(boards));
}

function createBoard() {
    const title = boardInput.value.trim();
    if (!title) return;
    
    boards.push({
        id: Date.now().toString(),
        title: title,
        tasks: []
    });
    
    boardInput.value = '';
    saveData();
    render();
}

function deleteBoard(id) {
    boards = boards.filter(b => b.id !== id);
    saveData();
    render();
}

function addTask(boardId, text) {
    const board = boards.find(b => b.id === boardId);
    if (!board || !text.trim()) return;
    
    board.tasks.push({
        id: Date.now().toString(),
        text: text.trim(),
        completed: false
    });
    
    saveData();
    render();
}

function toggleTask(boardId, taskId) {
    const board = boards.find(b => b.id === boardId);
    if (!board) return;
    
    const task = board.tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveData();
        render();
    }
}

function deleteTask(boardId, taskId) {
    const board = boards.find(b => b.id === boardId);
    if (!board) return;
    
    board.tasks = board.tasks.filter(t => t.id !== taskId);
    saveData();
    render();
}

function render() {
    boardsContainer.innerHTML = '';
    
    if (boards.length === 0) {
        boardsContainer.innerHTML = '<div class="empty-msg">هنوز لیستی ایجاد نشده است</div>';
        return;
    }
    
    boards.forEach(board => {
        const total = board.tasks.length;
        const done = board.tasks.filter(t => t.completed).length;
        const pct = total === 0 ? 0 : Math.round((done / total) * 100);
        
        // SVG setup
        const r = 23;
        const c = 2 * Math.PI * r;
        const offset = c - (pct / 100) * c;
        
        let tasksHtml = '';
        board.tasks.forEach(task => {
            tasksHtml += `
                <li class="task-item ${task.completed ? 'completed' : ''}">
                    <input type="checkbox" class="task-checkbox" 
                        ${task.completed ? 'checked' : ''} 
                        onchange="toggleTask('${board.id}', '${task.id}')">
                    <span class="task-text">${escapeHtml(task.text)}</span>
                    <button class="task-delete" onclick="deleteTask('${board.id}', '${task.id}')" title="حذف">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 12 19"></polyline></svg>
                    </button>
                </li>
            `;
        });
        
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-header">
                <h2 class="card-title">${escapeHtml(board.title)}</h2>
                <div class="progress-wrapper">
                    <svg class="progress-svg" viewBox="0 0 54 54">
                        <circle class="progress-bg" cx="27" cy="27" r="${r}"></circle>
                        <circle class="progress-circle" cx="27" cy="27" r="${r}" 
                            style="stroke-dasharray: ${c}; stroke-dashoffset: ${offset};"></circle>
                    </svg>
                    <div class="progress-text">${pct}%</div>
                </div>
            </div>
            
            <div class="task-input-row">
                <input type="text" id="input-${board.id}" placeholder="کار جدید...">
                <button onclick="
                    const txt = document.getElementById('input-${board.id}').value;
                    if(txt.trim()) {
                        addTask('${board.id}', txt);
                        document.getElementById('input-${board.id}').value = '';
                    }
                ">
                    افزودن
                </button>
            </div>
            
            <ul class="task-list">
                ${tasksHtml}
            </ul>
            
            <div class="card-footer">
                <button class="delete-board" onclick="deleteBoard('${board.id}')">حذف لیست</button>
            </div>
        `;
        
        boardsContainer.appendChild(card);
    });
}

function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
