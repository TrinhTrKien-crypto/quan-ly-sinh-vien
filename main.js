// ==========================
// 1. CHỌN CÁC PHẦN TỬ DOM
// ==========================
const btnOpenAddForm = document.getElementById('btnOpenAddForm');
const btnCancel = document.getElementById('btnCancel');
const studentModal = document.getElementById('studentModal');
const studentForm = document.getElementById('studentForm');
const studentTableBody = document.getElementById('studentTableBody');
const notification = document.getElementById('notification');
const modalTitle = document.getElementById('modalTitle');

// DOM Thống kê
const totalStudentsEl = document.getElementById('totalStudents');
const averageScoreEl = document.getElementById('averageScore');

// DOM Input Form
const idInput = document.getElementById('studentId');
const nameInput = document.getElementById('fullName');
const dobInput = document.getElementById('dob');
const classInput = document.getElementById('className');
const gpaInput = document.getElementById('gpa');
const emailInput = document.getElementById('email');

// ==========================
// 2. QUẢN LÝ DỮ LIỆU & STATE
// ==========================
// Lấy dữ liệu từ localStorage, nếu không có thì dùng mảng rỗng
let students = JSON.parse(localStorage.getItem('students')) || [];

// Biến lưu trạng thái: 'add' (Thêm mới) hoặc chứa mã sinh viên đang sửa
let currentEditingMode = 'add'; 

// ==========================
// 3. CÁC HÀM XỬ LÝ CHÍNH
// ==========================

// Hàm lưu dữ liệu vào localStorage
function saveToLocalStorage() {
    localStorage.setItem('students', JSON.stringify(students));
}

// Hàm render lại bảng dữ liệu và thống kê
function renderTable() {
    // Xóa nội dung cũ
    studentTableBody.innerHTML = '';
    
    let totalScore = 0;

    students.forEach(student => {
        totalScore += parseFloat(student.gpa);

        // Tạo chuỗi HTML cho mỗi hàng (Row)
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.dob}</td>
            <td>${student.className}</td>
            <td>${student.gpa}</td>
            <td>${student.email}</td>
            <td>
                <button class="btn btn-warning btn-edit" data-id="${student.id}">Sửa</button>
                <button class="btn btn-danger btn-delete" data-id="${student.id}">Xóa</button>
            </td>
        `;
        // Thêm vào body của bảng
        studentTableBody.appendChild(tr);
    });

    // Cập nhật thống kê
    totalStudentsEl.innerText = students.length;
    const avg = students.length > 0 ? (totalScore / students.length).toFixed(1) : 0.0;
    averageScoreEl.innerText = avg;
}

// Hàm hiển thị thông báo
function showNotification(message, isSuccess = true) {
    notification.innerText = message;
    notification.className = isSuccess ? 'success-msg' : 'error-msg'; // Đổi class
    notification.classList.remove('hidden'); // Hiển thị

    // Tự động ẩn sau 3 giây
    setTimeout(() => {
        notification.classList.add('hidden');
    }, 3000);
}

// Hàm mở Modal và reset/fill dữ liệu
function openModal(mode, studentId = null) {
    studentModal.classList.remove('hidden'); // Xóa class ẩn để hiển thị popup
    currentEditingMode = mode;

    if (mode === 'add') {
        modalTitle.innerText = "Thêm Sinh viên mới";
        studentForm.reset(); // Reset trắng form
        idInput.disabled = false; // Cho phép nhập ID
    } else if (mode === 'edit') {
        modalTitle.innerText = "Cập nhật Sinh viên";
        const student = students.find(s => s.id === studentId);
        
        // Nạp dữ liệu cũ lên form (Thay đổi value của input)
        idInput.value = student.id;
        nameInput.value = student.name;
        dobInput.value = student.dob;
        classInput.value = student.className;
        gpaInput.value = student.gpa;
        emailInput.value = student.email;
        
        idInput.disabled = true; // Không cho sửa Mã SV khi đang update
        currentEditingMode = studentId; // Lưu ID đang sửa vào biến state
    }
}

// Hàm đóng Modal
function closeModal() {
    studentModal.classList.add('hidden');
}

// ==========================
// 4. BẮT SỰ KIỆN (EVENT LISTENERS)
// ==========================

// Sự kiện mở form Thêm
btnOpenAddForm.addEventListener('click', () => {
    openModal('add');
});

// Sự kiện đóng form (Hủy)
btnCancel.addEventListener('click', closeModal);

// Sự kiện submit form (Thêm hoặc Sửa)
studentForm.addEventListener('submit', function(e) {
    e.preventDefault(); // Ngăn chặn reload trang

    // Lấy giá trị từ các ô input
    const studentData = {
        id: idInput.value.trim(),
        name: nameInput.value.trim(),
        dob: dobInput.value,
        className: classInput.value.trim(),
        gpa: parseFloat(gpaInput.value).toFixed(1),
        email: emailInput.value.trim()
    };

    if (currentEditingMode === 'add') {
        // Kiểm tra trùng Mã SV
        const isExist = students.some(s => s.id === studentData.id);
        if (isExist) {
            showNotification("Mã sinh viên đã tồn tại!", false);
            return;
        }
        students.push(studentData);
        showNotification("Thêm sinh viên thành công!");
    } else {
        // Chế độ sửa (Cập nhật dữ liệu)
        const index = students.findIndex(s => s.id === currentEditingMode);
        if (index !== -1) {
            students[index] = studentData;
            showNotification("Cập nhật sinh viên thành công!");
        }
    }

    saveToLocalStorage();
    renderTable();
    closeModal();
});

// EVENT DELEGATION: Bắt sự kiện click cho các nút Sửa/Xóa trong bảng
studentTableBody.addEventListener('click', function(e) {
    // Nếu phần tử click vào có chứa class 'btn-delete'
    if (e.target.classList.contains('btn-delete')) {
        const studentId = e.target.getAttribute('data-id');
        
        // Xác nhận trước khi xóa
        if (confirm(`Bạn có chắc chắn muốn xóa sinh viên mã ${studentId}?`)) {
            // Lọc bỏ sinh viên có ID cần xóa
            students = students.filter(s => s.id !== studentId);
            saveToLocalStorage();
            renderTable();
            showNotification("Đã xóa sinh viên thành công!");
        }
    }

    // Nếu phần tử click vào có chứa class 'btn-edit'
    if (e.target.classList.contains('btn-edit')) {
        const studentId = e.target.getAttribute('data-id');
        openModal('edit', studentId);
    }
});

// ==========================
// 5. KHỞI TẠO BAN ĐẦU
// ==========================
renderTable(); // Vẽ bảng lần đầu khi load trang