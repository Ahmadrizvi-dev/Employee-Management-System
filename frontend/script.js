
// =====================================
// EMPLOYEE MANAGEMENT SYSTEM
// JAVA SPRING BOOT + MYSQL
// =====================================

// 1. BACKEND API URL

const API_URL = "http://localhost:8080/api/employees";


// 2. CITY, STATE AND COUNTRY DATA

const locationData = {
    "India": {
        "Uttar Pradesh": [
            "Kanpur", "Lucknow", "Agra", "Varanasi", "Prayagraj"
        ],
        "Maharashtra": [
            "Mumbai", "Pune", "Nagpur", "Nashik", "Thane"
        ],
        "Madhya Pradesh": [
            "Bhopal", "Indore", "Gwalior", "Jabalpur", "Ujjain"
        ],
        "Rajasthan": [
            "Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer"
        ],
        "Gujarat": [
            "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar"
        ],
        "Bihar": [
            "Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Darbhanga"
        ],
        "West Bengal": [
            "Kolkata", "Howrah", "Durgapur", "Siliguri", "Asansol"
        ],
        "Karnataka": [
            "Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Belagavi"
        ],
        "Tamil Nadu": [
            "Chennai", "Coimbatore", "Madurai", "Salem", "Tiruchirappalli"
        ],
        "Assam": [
            "Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Tezpur"
        ]
    },

    "Canada": {
        "Ontario": ["Toronto", "Ottawa"],
        "British Columbia": ["Vancouver", "Victoria"],
        "Alberta": ["Calgary"]
    }
};


// 3. GET HTML ELEMENTS

const employeeForm = document.getElementById("employeeForm");

const employeeId = document.getElementById("employeeId");
const employeeName = document.getElementById("employeeName");
const email = document.getElementById("email");
const mobile = document.getElementById("mobile");
const gender = document.getElementById("gender");
const department = document.getElementById("department");
const joiningDate = document.getElementById("joiningDate");
const city = document.getElementById("city");
const state = document.getElementById("state");
const country = document.getElementById("country");
const address = document.getElementById("address");

const employeeTable = document.getElementById("employeeTable");
const submitBtn = document.getElementById("submitBtn");
const formTitle = document.getElementById("formTitle");


// 4. EMPLOYEE ARRAY

let employees = [];


// 5. API REQUEST HELPER



    
async function apiRequest(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
            errorText || `Server error: ${response.status}`
        );
    }

    const responseText = await response.text();

    if (!responseText) {
        return null;
    }

    return JSON.parse(responseText);
}



// 6. LOAD CITIES IN DROPDOWN

function loadCities() {

    city.innerHTML = '<option value="">Select City</option>';

    for (const [countryName, states] of Object.entries(locationData)) {

        for (const [stateName, cities] of Object.entries(states)) {

            cities.forEach(cityName => {

                const option = document.createElement("option");

                option.value = cityName;

                option.textContent =
                    `${cityName} - ${stateName}, ${countryName}`;

                city.appendChild(option);

            });
        }
    }
}


// 7. AUTO FILL STATE AND COUNTRY

city.addEventListener("change", function () {

    const selectedCity = city.value;

    state.value = "";
    country.value = "";

    for (const [countryName, states] of Object.entries(locationData)) {

        for (const [stateName, cities] of Object.entries(states)) {

            if (cities.includes(selectedCity)) {

                state.value = stateName;
                country.value = countryName;

                return;
            }
        }
    }
});


// 8. LOAD EMPLOYEES FROM MYSQL

async function loadEmployees() {

    try {

        employees = await apiRequest(API_URL);

        displayEmployees();

    } catch (error) {

        console.error("Loading error:", error);

        alert("Unable to load employees. Check whether Java backend is running.");

    }
}


// 9. DISPLAY EMPLOYEES

function displayEmployees() {

    employeeTable.innerHTML = "";

    if (employees.length === 0) {

        employeeTable.innerHTML = `
            <tr>
                <td colspan="6">No employee records available</td>
            </tr>
        `;

        return;
    }

    employees.forEach(employee => {

        const row = document.createElement("tr");

        const values = [
            employee.id,
            employee.employeeName,
            employee.email,
            employee.department,
            employee.city
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "";

            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");

        ["view", "edit", "delete"].forEach(action => {

            const button = document.createElement("button");

            button.type = "button";
            button.dataset.action = action;
            button.dataset.id = employee.id;
            button.textContent =
                action.charAt(0).toUpperCase() + action.slice(1);

            actionCell.appendChild(button);

        });

        row.appendChild(actionCell);

        employeeTable.appendChild(row);

    });
}


// 10. ADD AND UPDATE EMPLOYEE

employeeForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const existingId = employeeId.value;

    const employee = {

        employeeName: employeeName.value.trim(),
        email: email.value.trim(),
        mobile: mobile.value.trim(),
        gender: gender.value,
        department: department.value,
        joiningDate: joiningDate.value,
        city: city.value,
        state: state.value,
        country: country.value,
        address: address.value.trim()

    };

    if (
        !employee.employeeName ||
        !employee.email ||
        !employee.mobile ||
        !employee.department ||
        !employee.city ||
        !employee.state ||
        !employee.country
    ) {

        alert("Please fill all required fields.");

        return;
    }

    try {

        if (existingId) {

            // UPDATE EMPLOYEE IN MYSQL

            await apiRequest(`${API_URL}/${existingId}`, {

                method: "PUT",

                body: JSON.stringify(employee)

            });

            alert("Employee updated successfully!");

        } else {

            // ADD EMPLOYEE IN MYSQL

            await apiRequest(API_URL, {

                method: "POST",

                body: JSON.stringify(employee)

            });

            alert("Employee added successfully!");

        }

        await loadEmployees();

        resetEmployeeForm();

    } catch (error) {

        console.error("Save error:", error);

        alert("Unable to save employee: " + error.message);

    }

});


// 11. RESET FORM

function resetEmployeeForm() {

    employeeForm.reset();

    employeeId.value = "";

    state.value = "";
    country.value = "";

    formTitle.textContent = "Add New Employee";

    submitBtn.textContent = "Add Employee";

}


// RESET BUTTON HANDLING

employeeForm.addEventListener("reset", function () {

    setTimeout(() => {

        employeeId.value = "";

        state.value = "";
        country.value = "";

        formTitle.textContent = "Add New Employee";

        submitBtn.textContent = "Add Employee";

    }, 0);

});


// 12. VIEW, EDIT AND DELETE EMPLOYEE

employeeTable.addEventListener("click", async function (event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    const id = button.dataset.id;

    const employee = employees.find(
        e => String(e.id) === String(id)
    );

    if (!employee) return;


    // VIEW EMPLOYEE

    if (action === "view") {

        alert(
            "EMPLOYEE DETAILS\n\n" +

            "Employee ID: " + employee.id + "\n" +
            "Name: " + employee.employeeName + "\n" +
            "Email: " + employee.email + "\n" +
            "Mobile: " + employee.mobile + "\n" +
            "Gender: " + employee.gender + "\n" +
            "Department: " + employee.department + "\n" +
            "Joining Date: " + employee.joiningDate + "\n" +
            "City: " + employee.city + "\n" +
            "State: " + employee.state + "\n" +
            "Country: " + employee.country + "\n" +
            "Address: " + employee.address
        );

    }


    // EDIT EMPLOYEE

    else if (action === "edit") {

        employeeId.value = employee.id;

        employeeName.value = employee.employeeName;
        email.value = employee.email;
        mobile.value = employee.mobile;
        gender.value = employee.gender;
        department.value = employee.department;
        joiningDate.value = employee.joiningDate;
        city.value = employee.city;

        state.value = employee.state;
        country.value = employee.country;

        address.value = employee.address;

        formTitle.textContent = "Edit Employee";

        submitBtn.textContent = "Update Employee";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    // DELETE EMPLOYEE

    else if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this employee?"
        );

        if (confirmDelete) {

            try {

                await apiRequest(`${API_URL}/${id}`, {

                    method: "DELETE"

                });

                await loadEmployees();

                alert("Employee deleted successfully!");

            } catch (error) {

                console.error("Delete error:", error);

                alert("Unable to delete employee: " + error.message);

            }

        }

    }

});


// 13. INITIALIZE APPLICATION

loadCities();

loadEmployees();
