const KEY = 'minimalTodoData_v1'; // همون کلید قبلی، تا داده‌ها بمونن
let boards = JSON.parse(localStorage.getItem(KEY)) || [];

const boardInput = document.getElementById('boardInput');
const container = document.getElementById('boardsContainer');

const TRASH_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 12 19"></polyline></svg>';
const EDIT_STYLE = 'background:none; border:none; cursor:pointer; padding:0.25rem;';

// ذخیره و نمایش دوباره
function update() {
    localStorage.setItem(KEY, JSON.stringify(boards));
    render();
}

function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return text.replace(/[&<>"']/g, ch => map[ch]);
}

// متن جدید رو می‌پرسه؛ اگه Cancel یا خالی بود، همون قبلی برمی‌گرده
function ask(oldText) {
    return prompt('متن جدید:', oldText)?.trim() || oldText;
}

function createBoard() {
    const title = boardInput.value.trim();
    if (!title) return;

    boards.push({ id: Date.now().toString(), title, tasks: [] });
    boardInput.value = '';
    update();
}

function taskHtml(task) {
    return `
        <li class="task-item ${task.completed ? 'completed' : ''}" data-task="${task.id}">
            <input type="checkbox" class="task-checkbox" data-action="toggle" ${task.completed ? 'checked' : ''}>
            <span class="task-text">${escapeHtml(task.text)}</span>
            <button style="${EDIT_STYLE}" data-action="editTask" title="ادیت">✏️</button>
            <button class="task-delete" data-action="deleteTask" title="حذف">${TRASH_ICON}</button>
        </li>`;
}

function boardHtml(board) {
    const done = board.tasks.filter(t => t.completed).length;
    const pct = board.tasks.length ? Math.round(done / board.tasks.length * 100) : 0;
    const c = 2 * Math.PI * 23; // محیط دایره

    return `
        <div class="card" data-board="${board.id}">
            <div class="card-header">
                <h2 class="card-title">${escapeHtml(board.title)}</h2>
                <div class="progress-wrapper">
                    <svg class="progress-svg" viewBox="0 0 54 54">
                        <circle class="progress-bg" cx="27" cy="27" r="23"></circle>
                        <circle class="progress-circle" cx="27" cy="27" r="23"
                            style="stroke-dasharray:${c}; stroke-dashoffset:${c - c * pct / 100}"></circle>
                    </svg>
                    <div class="progress-text">${pct}%</div>
                </div>
            </div>
            <div class="task-input-row">
                <input type="text" placeholder="کار جدید...">
                <button data-action="addTask">افزودن</button>
            </div>
            <ul class="task-list">${board.tasks.map(taskHtml).join('')}</ul>
            <div class="card-footer">
                <button style="${EDIT_STYLE}" data-action="editBoard" title="ادیت نام">✏️</button>
                <button class="delete-board" data-action="deleteBoard">حذف لیست</button>
            </div>
        </div>`;
}

function render() {
    container.innerHTML = boards.length
        ? boards.map(boardHtml).join('')
        : '<div class="empty-msg">هنوز لیستی ایجاد نشده است</div>';
}

// یک شنونده برای همه‌ی دکمه‌ها
container.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;

    const action = el.dataset.action;
    const card = el.closest('.card');
    const board = boards.find(b => b.id === card.dataset.board);
    const taskId = el.closest('.task-item')?.dataset.task;
    const task = board.tasks.find(t => t.id === taskId);

    if (action === 'addTask') {
        const text = card.querySelector('.task-input-row input').value.trim();
        if (!text) return;
        board.tasks.push({ id: Date.now().toString(), text, completed: false });
    }
    if (action === 'toggle') task.completed = !task.completed;
    if (action === 'editTask') task.text = ask(task.text);
    if (action === 'deleteTask') board.tasks = board.tasks.filter(t => t !== task);
    if (action === 'editBoard') board.title = ask(board.title);
    if (action === 'deleteBoard') boards = boards.filter(b => b !== board);

    update();
});

document.getElementById('addBoardBtn').addEventListener('click', createBoard);
boardInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') createBoard();
});

render();