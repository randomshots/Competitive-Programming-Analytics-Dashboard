// Default user lists for each platform
const defaultAtCoderUsers = [
    "jalaluddin420",
    "sonu24", "manichandana",
    "lrv", "shiva_karthik121", "advaithchaitanya",
    "B_Bharath_Kumar", "jakkalaramu",
];

const defaultCodeforcesUsers = [
    "jalaluddin420",
    "_soma_shekar_", "manichandanaa",
    "lrvkausthubh", "shiva_karthik121", "advaithchaitanya",
    "bharathkumarbilakanti", "codercp",
];

// User mapping to connect AtCoder and CodeForces IDs
const userMapping = {};
defaultAtCoderUsers.forEach((user, index) => {
    userMapping[user] = {
        atcoder: user,
        codeforces: defaultCodeforcesUsers[index] || user
    };
});

// Track selected users - will be populated with all users by default
let selectedUsers = [];

// Track if all users are selected
let allSelected = false;

// Store the fetched data
let fetchedData = {
    atcoder: [],
    codeforces: []
};

// Store the combined data
let combinedData = [];

// Store platform visibility
let platformVisibility = {
    atcoder: true,
    codeforces: true
};

// Store the category filters
let categoryFilters = {
    "A": true,
    "B": true,
    "C": true,
    "D": true,
    "E": true,
    "F": true,
    "G": true,
    "H/Ex": true,
    "CF-800": true,
    "CF-1000": true,
    "CF-1200": true,
    "CF-1400": true,
    "CF-1600": true,
    "CF-1900": true
};

// ==================== INITIALIZATION ====================

document.addEventListener('DOMContentLoaded', function() {
    // Select all users by default
    selectAllUsersByDefault();

    // Setup dropdown for user selection
    setupUserDropdown();

    // Setup selected users dropdown toggle
    setupSelectedUsersDropdown();

    // Add theme switch functionality
    setupThemeSwitch();

    // Set up filter listeners
    setupFilterListeners();

    // Auto-fetch stats on page load
    fetchStats();
});

// Select all users by default on page load
function selectAllUsersByDefault() {
    // Clear any existing selection
    selectedUsers = [];

    // Add all users from userMapping to selectedUsers
    Object.keys(userMapping).forEach(username => {
        selectedUsers.push(username);
    });

    // Update the allSelected flag
    allSelected = true;
}

// Setup theme switch functionality
function setupThemeSwitch() {
    const themeSwitch = document.getElementById('checkbox');
    const themeLabel = document.getElementById('theme-label');

    if (!themeSwitch || !themeLabel) return;

    // Check if user has previously selected a theme
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);

    // Update checkbox state based on saved preference
    if (currentTheme === 'dark') {
        themeSwitch.checked = true;
        themeLabel.textContent = 'Dark Mode';
    }

    // Listen for theme toggle
    themeSwitch.addEventListener('change', function() {
        if (this.checked) {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            themeLabel.textContent = 'Dark Mode';
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
            themeLabel.textContent = 'Light Mode';
        }
    });
}

// ==================== USER DROPDOWN FUNCTIONALITY ====================

function setupUserDropdown() {
    const searchInput = document.getElementById('user-search');
    const dropdownMenu = document.getElementById('dropdown-menu');
    const toggleAllButton = document.getElementById('toggle-all-users');

    if (!searchInput || !dropdownMenu) return;

    // Make sure dropdown is hidden initially
    dropdownMenu.classList.remove('show');

    // Initially populate dropdown with all users (but keep it hidden)
    populateDropdown('', false);

    // Update selected users display (shows all users selected)
    updateSelectedUsersDisplay();

    // Update toggle button text (should show "Deselect All" since all are selected)
    updateToggleAllButtonText();

    // Add search functionality
    searchInput.addEventListener('input', function() {
        const value = this.value.trim().toLowerCase();
        populateDropdown(value, value !== '');
        updateToggleAllButtonText();
    });

    // Toggle dropdown visibility when clicking on search input
    searchInput.addEventListener('click', function(e) {
        e.stopPropagation();
        dropdownMenu.classList.toggle('show');
    });

    // Hide dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!dropdownMenu.contains(e.target) &&
            e.target !== searchInput &&
            e.target !== toggleAllButton) {
            dropdownMenu.classList.remove('show');
        }
    });

    // Set up toggle all button
    if (toggleAllButton) {
        toggleAllButton.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleAllVisibleUsers();
        });
    }
}

function populateDropdown(searchTerm, shouldShow = false) {
    const dropdownMenu = document.getElementById('dropdown-menu');
    if (!dropdownMenu) return;

    dropdownMenu.innerHTML = '';

    // Filter users based on search term
    const filteredUsers = Object.keys(userMapping).filter(username => {
        const atcoderId = userMapping[username].atcoder.toLowerCase();
        const codeforcesId = userMapping[username].codeforces.toLowerCase();

        return username.toLowerCase().includes(searchTerm) ||
            atcoderId.includes(searchTerm) ||
            codeforcesId.includes(searchTerm);
    });

    // If no results, show message
    if (filteredUsers.length === 0) {
        const noResults = document.createElement('div');
        noResults.className = 'no-results';
        noResults.textContent = 'No users found';
        dropdownMenu.appendChild(noResults);
        updateToggleAllButtonText();
        return;
    }

    // Add user options to dropdown
    filteredUsers.forEach(username => {
        const item = document.createElement('div');
        item.className = 'dropdown-item';

        // Create main username display
        const nameSpan = document.createElement('span');
        nameSpan.textContent = username;

        // Create platform tags
        const platformTags = document.createElement('div');
        platformTags.className = 'platform-tags';

        if (userMapping[username].atcoder !== userMapping[username].codeforces) {
            const atcoderTag = document.createElement('span');
            atcoderTag.title = `AtCoder: ${userMapping[username].atcoder}`;

            const codeforcesTag = document.createElement('span');
            codeforcesTag.title = `CodeForces: ${userMapping[username].codeforces}`;

            platformTags.appendChild(atcoderTag);
            platformTags.appendChild(codeforcesTag);
        }

        item.appendChild(nameSpan);
        item.appendChild(platformTags);

        // Highlight if already selected
        if (selectedUsers.includes(username)) {
            item.classList.add('selected');
        }

        // Add click handler
        item.addEventListener('click', function(e) {
            toggleUserSelection(username, e);
        });

        dropdownMenu.appendChild(item);
    });

    if (shouldShow) {
        dropdownMenu.classList.add('show');
    }

    updateToggleAllButtonText();
}

function toggleUserSelection(username, event) {
    const index = selectedUsers.indexOf(username);
    const searchInput = document.getElementById('user-search');
    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : '';

    const isRemoveButtonClick = event && event.target && event.target.classList.contains('remove-user');

    if (index === -1) {
        selectedUsers.push(username);
        updateSelectedUsersDisplay();
        populateDropdown(searchTerm, true);

        if (searchInput) {
            searchInput.focus();
            searchInput.select();
        }
    } else {
        selectedUsers.splice(index, 1);
        updateSelectedUsersDisplay();

        if (!isRemoveButtonClick) {
            populateDropdown(searchTerm, true);
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
            }
        }
    }

    updateToggleAllButtonText();
}

function toggleAllVisibleUsers() {
    const dropdownMenu = document.getElementById('dropdown-menu');
    const visibleItems = dropdownMenu ? dropdownMenu.querySelectorAll('.dropdown-item') : [];
    const toggleAllButton = document.getElementById('toggle-all-users');

    if (!toggleAllButton) return;

    const selectAll = toggleAllButton.textContent === 'Select All';

    visibleItems.forEach(item => {
        const username = item.querySelector('span').textContent;
        const isCurrentlySelected = selectedUsers.includes(username);

        if (selectAll && !isCurrentlySelected) {
            selectedUsers.push(username);
            item.classList.add('selected');
        } else if (!selectAll && isCurrentlySelected) {
            selectedUsers = selectedUsers.filter(u => u !== username);
            item.classList.remove('selected');
        }
    });

    updateSelectedUsersDisplay();
    updateToggleAllButtonText();
}

function updateToggleAllButtonText() {
    const dropdownMenu = document.getElementById('dropdown-menu');
    const visibleItems = dropdownMenu ? dropdownMenu.querySelectorAll('.dropdown-item') : [];
    const toggleAllButton = document.getElementById('toggle-all-users');

    if (!toggleAllButton) return;

    if (visibleItems.length === 0) {
        toggleAllButton.textContent = 'Select All';
        return;
    }

    const allSelected = Array.from(visibleItems).every(item => {
        const username = item.querySelector('span').textContent;
        return selectedUsers.includes(username);
    });

    toggleAllButton.textContent = allSelected ? 'Deselect All' : 'Select All';
}

function updateSelectedUsersDisplay() {
    const container = document.getElementById('selected-users');
    const headerElement = document.getElementById('selected-users-header');

    if (!container || !headerElement) return;

    // Update count in header
    let countElement = document.getElementById('selected-users-count');
    if (countElement) {
        countElement.textContent = selectedUsers.length;
    }

    // Clear container
    container.innerHTML = '';

    if (selectedUsers.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-selection';
        emptyMessage.textContent = 'No users selected. Search and select users above.';
        container.appendChild(emptyMessage);
        return;
    }

    selectedUsers.forEach(username => {
        const userTag = document.createElement('div');
        userTag.className = 'selected-user-tag';

        const nameSpan = document.createElement('span');
        nameSpan.textContent = username;
        userTag.appendChild(nameSpan);

        if (userMapping[username] && userMapping[username].atcoder !== userMapping[username].codeforces) {
            const platformTags = document.createElement('div');
            platformTags.className = 'platform-tags';
            userTag.appendChild(platformTags);
        }

        const removeBtn = document.createElement('span');
        removeBtn.className = 'remove-user';
        removeBtn.textContent = '×';
        removeBtn.title = 'Remove user';
        removeBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleUserSelection(username, e);
        });
        userTag.appendChild(removeBtn);

        container.appendChild(userTag);
    });
}

function setupSelectedUsersDropdown() {
    const header = document.getElementById('selected-users-header');
    const dropdownContent = document.getElementById('selected-users');

    if (!header || !dropdownContent) return;

    header.addEventListener('click', function(e) {
        dropdownContent.classList.toggle('collapsed');
        header.classList.toggle('open');
        e.stopPropagation();
    });

    document.addEventListener('click', function(e) {
        if (!header.contains(e.target) && !dropdownContent.contains(e.target)) {
            dropdownContent.classList.add('collapsed');
            header.classList.remove('open');
        }
    });
}

// ==================== TAB FUNCTIONALITY ====================

function showTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.style.display = 'none';
    });

    const targetTab = document.getElementById(tabId);
    if (targetTab) {
        targetTab.style.display = 'block';
    }

    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });

    const buttons = document.querySelectorAll('.tab-button');
    for (let i = 0; i < buttons.length; i++) {
        if (buttons[i].onclick && buttons[i].onclick.toString().includes(tabId)) {
            buttons[i].classList.add('active');
            break;
        }
    }
}

// ==================== FILTER FUNCTIONALITY ====================

function setupFilterListeners() {
    const allCheckbox = document.getElementById('filter-all');
    if (allCheckbox) {
        allCheckbox.addEventListener('change', function() {
            const checked = this.checked;

            document.querySelectorAll('.filter-checkbox input:not(#filter-all)').forEach(checkbox => {
                checkbox.checked = checked;
                let category = checkbox.id.replace('filter-', '');
                if (category === 'H') category = 'H/Ex';
                categoryFilters[category] = checked;
            });
        });
    }

    document.querySelectorAll('#atcoder-categories .filter-checkbox input').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            let category = this.id.replace('filter-', '');
            if (category === 'H') category = 'H/Ex';
            categoryFilters[category] = this.checked;
            updateAllCheckboxState();
        });
    });

    document.querySelectorAll('#codeforces-categories .filter-checkbox input').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const category = this.id.replace('filter-', '');
            categoryFilters[category] = this.checked;
            updateAllCheckboxState();
        });
    });

    const showAtcoder = document.getElementById('show-atcoder');
    if (showAtcoder) {
        showAtcoder.addEventListener('change', function() {
            platformVisibility.atcoder = this.checked;
        });
    }

    const showCodeforces = document.getElementById('show-codeforces');
    if (showCodeforces) {
        showCodeforces.addEventListener('change', function() {
            platformVisibility.codeforces = this.checked;
        });
    }

    const applyFilter = document.getElementById('apply-filter');
    if (applyFilter) {
        applyFilter.addEventListener('click', function() {
            combineAndRenderData();
        });
    }
}

function updateAllCheckboxState() {
    const allCheckbox = document.getElementById('filter-all');
    if (!allCheckbox) return;

    const allCategoryCheckboxes = document.querySelectorAll('.filter-checkbox input:not(#filter-all)');
    const allChecked = Array.from(allCategoryCheckboxes).every(cb => cb.checked);
    allCheckbox.checked = allChecked;
}

// ==================== DATA FETCHING ====================

async function fetchStats() {
    let selectedUsernames = [];

    const profilesTab = document.getElementById('profiles-tab');
    if (profilesTab && profilesTab.style.display !== 'none') {
        if (selectedUsers.length === 0) {
            alert("Please select at least one user from the dropdown.");
            return;
        }
        selectedUsernames = selectedUsers;
    } else {
        const atcoderText = document.getElementById("atcoder-usernames")?.value.trim() || "";
        const codeforcesText = document.getElementById("codeforces-usernames")?.value.trim() || "";

        if (!atcoderText && !codeforcesText) {
            alert("Please either select users from the dropdown or enter usernames manually for at least one platform.");
            return;
        }

        const atcoderUsers = atcoderText.split("\n").map(u => u.trim()).filter(u => u);
        const codeforcesUsers = codeforcesText.split("\n").map(u => u.trim()).filter(u => u);
        const maxCount = Math.max(atcoderUsers.length, codeforcesUsers.length);

        for (let i = 0; i < maxCount; i++) {
            const mappedUser = `user_${i+1}`;
            userMapping[mappedUser] = {
                atcoder: atcoderUsers[i] || "",
                codeforces: codeforcesUsers[i] || ""
            };
            selectedUsernames.push(mappedUser);
        }
    }

    fetchedData = {
        atcoder: [],
        codeforces: []
    };

    let fetchAtCoder = true;
    let fetchCodeforces = true;

    const manualTab = document.getElementById('manual-tab');
    if (manualTab && manualTab.style.display !== 'none') {
        const atcoderCheckbox = document.getElementById('platform-atcoder');
        const codeforcesCheckbox = document.getElementById('platform-codeforces');

        fetchAtCoder = atcoderCheckbox && atcoderCheckbox.checked;
        fetchCodeforces = codeforcesCheckbox && codeforcesCheckbox.checked;

        if (!fetchAtCoder && !fetchCodeforces) {
            alert("Please select at least one platform to fetch data from.");
            return;
        }
    }

    const tableContainer = document.getElementById("table-container");
    if (tableContainer) {
        tableContainer.innerHTML = "<p>Fetching data from both platforms, please wait...</p>";
    }

    const fetchPromises = [];

    if (fetchAtCoder) {
        fetchPromises.push(fetchAtCoderData(selectedUsernames));
    }

    if (fetchCodeforces) {
        fetchPromises.push(fetchCodeforcesData(selectedUsernames));
    }

    try {
        await Promise.all(fetchPromises);
        combineAndRenderData();

        const timestamp = new Date();
        const timestampElement = document.getElementById("timestamp");
        if (timestampElement) {
            timestampElement.innerHTML = `Generated on: ${timestamp.toLocaleString()}<br><small><i>Note: "N/A" indicates that the user ID was not found or there was an error fetching data.</i></small>`;
        }
    } catch (error) {
        console.error("Error fetching data:", error);
        if (tableContainer) {
            tableContainer.innerHTML = "<p>Error fetching data. Please try again.</p>";
        }
    }
}

async function fetchAtCoderData(selectedUsernames) {
    for (let username of selectedUsernames) {
        const atcoderUsername = userMapping[username]?.atcoder;
        if (!atcoderUsername) continue;

        try {
            const res = await fetch(`https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${atcoderUsername}&from_second=0`);
            if (!res.ok) throw new Error("Failed to fetch");
            const submissions = await res.json();
            const accepted = submissions.filter(sub => sub.result === "AC");
            const solvedProblems = [...new Set(accepted.map(sub => sub.problem_id))];

            const levels = {
                "A": 0,
                "B": 0,
                "C": 0,
                "D": 0,
                "E": 0,
                "F": 0,
                "G": 0,
                "H/Ex": 0
            };

            solvedProblems.forEach(pid => {
                if (pid.endsWith("_a")) levels["A"]++;
                else if (pid.endsWith("_b")) levels["B"]++;
                else if (pid.endsWith("_c")) levels["C"]++;
                else if (pid.endsWith("_d")) levels["D"]++;
                else if (pid.endsWith("_e")) levels["E"]++;
                else if (pid.endsWith("_f")) levels["F"]++;
                else if (pid.endsWith("_g")) levels["G"]++;
                else if (pid.endsWith("_h") || pid.endsWith("_ex")) levels["H/Ex"]++;
            });

            const total = Object.values(levels).reduce((a, b) => a + b, 0);
            fetchedData.atcoder.push({
                Username: username,
                PlatformUsername: atcoderUsername,
                Platform: "AtCoder",
                ...levels,
                Total: total
            });
        } catch (e) {
            fetchedData.atcoder.push({
                Username: username,
                PlatformUsername: atcoderUsername,
                Platform: "AtCoder",
                "A": "Err",
                "B": "Err",
                "C": "Err",
                "D": "Err",
                "E": "Err",
                "F": "Err",
                "G": "Err",
                "H/Ex": "Err",
                "Total": "Err"
            });
        }
    }
}

async function fetchCodeforcesData(selectedUsernames) {
    for (let username of selectedUsernames) {
        const codeforcesUsername = userMapping[username]?.codeforces;
        if (!codeforcesUsername) continue;

        try {
            const res = await fetch(`https://codeforces.com/api/user.status?handle=${codeforcesUsername}`);
            if (!res.ok) throw new Error("Failed to fetch");
            const data = await res.json();

            if (data.status !== "OK") throw new Error("API returned error");

            const submissions = data.result;
            const accepted = submissions.filter(sub => sub.verdict === "OK");

            const solvedProblems = [];
            const uniqueProblemIds = new Set();

            accepted.forEach(sub => {
                const problemId = `${sub.contestId}_${sub.problem.index}`;
                if (!uniqueProblemIds.has(problemId)) {
                    uniqueProblemIds.add(problemId);
                    solvedProblems.push({
                        id: problemId,
                        rating: sub.problem.rating || 0
                    });
                }
            });

            const exactRatings = {
                "CF-900": 0,
                "CF-1000": 0,
                "CF-1100": 0,
                "CF-1200": 0,
                "CF-1300": 0,
                "CF-1400": 0,
                "CF-1500": 0,
                "CF-1600": 0
            };

            solvedProblems.forEach(problem => {
                const rating = problem.rating;
                if (rating === 900) exactRatings["CF-900"]++;
                else if (rating === 1000) exactRatings["CF-1000"]++;
                else if (rating === 1100) exactRatings["CF-1100"]++;
                else if (rating === 1200) exactRatings["CF-1200"]++;
                else if (rating === 1300) exactRatings["CF-1300"]++;
                else if (rating === 1400) exactRatings["CF-1400"]++;
                else if (rating === 1500) exactRatings["CF-1500"]++;
                else if (rating === 1600) exactRatings["CF-1600"]++;
            });

            const total = Object.values(exactRatings).reduce((a, b) => a + b, 0);
            fetchedData.codeforces.push({
                Username: username,
                PlatformUsername: codeforcesUsername,
                Platform: "CodeForces",
                ...exactRatings,
                Total: total
            });
        } catch (e) {
            fetchedData.codeforces.push({
                Username: username,
                PlatformUsername: codeforcesUsername,
                Platform: "CodeForces",
                "CF-900": "Err",
                "CF-1000": "Err",
                "CF-1100": "Err",
                "CF-1200": "Err",
                "CF-1300": "Err",
                "CF-1400": "Err",
                "CF-1500": "Err",
                "CF-1600": "Err",
                "Total": "Err"
            });
        }
    }
}

// ==================== DATA CONSOLIDATION AND RENDERING ====================

function consolidateUserData() {
    const consolidatedData = [];
    const userMap = new Map();

    if (platformVisibility.atcoder) {
        fetchedData.atcoder.forEach(atcoderUser => {
            userMap.set(atcoderUser.Username, {
                Username: atcoderUser.Username,
                AtCoderUsername: atcoderUser.PlatformUsername,
                CodeforcesUsername: "",
                "A": atcoderUser.A,
                "B": atcoderUser.B,
                "C": atcoderUser.C,
                "D": atcoderUser.D,
                "E": atcoderUser.E,
                "CF-900": "-",
                "CF-1000": "-",
                "CF-1100": "-",
                "CF-1200": "-",
                "CF-1300": "-",
                "CF-1400": "-",
                "CF-1500": "-",
                "CF-1600": "-",
                Total: (atcoderUser.Total === "Err") ? "Err" : ((parseInt(atcoderUser.A) || 0) +
                    (parseInt(atcoderUser.B) || 0) +
                    (parseInt(atcoderUser.C) || 0) +
                    (parseInt(atcoderUser.D) || 0) +
                    (parseInt(atcoderUser.E) || 0))
            });
        });
    }

    if (platformVisibility.codeforces) {
        fetchedData.codeforces.forEach(cfUser => {
            if (userMap.has(cfUser.Username)) {
                const userData = userMap.get(cfUser.Username);
                userData.CodeforcesUsername = cfUser.PlatformUsername;
                userData["CF-900"] = cfUser["CF-900"];
                userData["CF-1000"] = cfUser["CF-1000"];
                userData["CF-1100"] = cfUser["CF-1100"];
                userData["CF-1200"] = cfUser["CF-1200"];
                userData["CF-1300"] = cfUser["CF-1300"];
                userData["CF-1400"] = cfUser["CF-1400"];
                userData["CF-1500"] = cfUser["CF-1500"];
                userData["CF-1600"] = cfUser["CF-1600"];

                if (userData.Total !== "Err" && cfUser.Total !== "Err") {
                    userData.Total += (parseInt(cfUser["CF-900"]) || 0) +
                        (parseInt(cfUser["CF-1000"]) || 0) +
                        (parseInt(cfUser["CF-1100"]) || 0) +
                        (parseInt(cfUser["CF-1200"]) || 0) +
                        (parseInt(cfUser["CF-1300"]) || 0) +
                        (parseInt(cfUser["CF-1400"]) || 0) +
                        (parseInt(cfUser["CF-1500"]) || 0) +
                        (parseInt(cfUser["CF-1600"]) || 0);
                }
            } else {
                userMap.set(cfUser.Username, {
                    Username: cfUser.Username,
                    AtCoderUsername: "",
                    CodeforcesUsername: cfUser.PlatformUsername,
                    "A": "-",
                    "B": "-",
                    "C": "-",
                    "D": "-",
                    "E": "-",
                    "CF-900": cfUser["CF-900"],
                    "CF-1000": cfUser["CF-1000"],
                    "CF-1100": cfUser["CF-1100"],
                    "CF-1200": cfUser["CF-1200"],
                    "CF-1300": cfUser["CF-1300"],
                    "CF-1400": cfUser["CF-1400"],
                    "CF-1500": cfUser["CF-1500"],
                    "CF-1600": cfUser["CF-1600"],
                    Total: (cfUser.Total === "Err") ? "Err" : ((parseInt(cfUser["CF-900"]) || 0) +
                        (parseInt(cfUser["CF-1000"]) || 0) +
                        (parseInt(cfUser["CF-1100"]) || 0) +
                        (parseInt(cfUser["CF-1200"]) || 0) +
                        (parseInt(cfUser["CF-1300"]) || 0) +
                        (parseInt(cfUser["CF-1400"]) || 0) +
                        (parseInt(cfUser["CF-1500"]) || 0) +
                        (parseInt(cfUser["CF-1600"]) || 0))
                });
            }
        });
    }

    userMap.forEach(userData => {
        consolidatedData.push(userData);
    });

    return consolidatedData;
}

function combineAndRenderData() {
    const consolidatedData = consolidateUserData();

    consolidatedData.sort((a, b) => {
        if (a.Total === "Err") return 1;
        if (b.Total === "Err") return -1;
        return b.Total - a.Total;
    });

    renderConsolidatedTable(consolidatedData);
}

function renderConsolidatedTable(data) {
    const tableContainer = document.getElementById("table-container");
    if (!tableContainer) return;

    if (data.length === 0) {
        tableContainer.innerHTML = "<p>No data to display. Please select at least one user.</p>";
        return;
    }

    let html = `<table>
    <tr>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687848/atcoder_image_czj4fy.jpg" alt="AtCoder" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             Username
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687847/codeforces_image_xzptbe.jpg" alt="CodeForces" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             Username
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687848/atcoder_image_czj4fy.jpg" alt="AtCoder" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             A
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687848/atcoder_image_czj4fy.jpg" alt="AtCoder" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             B
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687847/codeforces_image_xzptbe.jpg" alt="CodeForces" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             900
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687847/codeforces_image_xzptbe.jpg" alt="CodeForces" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             1000
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687847/codeforces_image_xzptbe.jpg" alt="CodeForces" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             1100
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687848/atcoder_image_czj4fy.jpg" alt="AtCoder" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             C
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687847/codeforces_image_xzptbe.jpg" alt="CodeForces" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             1200
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687847/codeforces_image_xzptbe.jpg" alt="CodeForces" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             1300
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687848/atcoder_image_czj4fy.jpg" alt="AtCoder" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             D
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687847/codeforces_image_xzptbe.jpg" alt="CodeForces" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             1400
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687847/codeforces_image_xzptbe.jpg" alt="CodeForces" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             1500
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687847/codeforces_image_xzptbe.jpg" alt="CodeForces" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             1600
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">
            <img src="https://res.cloudinary.com/dldbsjets/image/upload/v1760687848/atcoder_image_czj4fy.jpg" alt="AtCoder" style="height: 20px; vertical-align: middle; margin-right: 5px;"> 
             E
        </th>
        <th style="padding-top: 7px; padding-bottom: 7px;">Total</th>
    </tr>`;

    const validUsers = data.filter(user => user.Total !== "Err");
    const topTotal = validUsers.length > 0 ? Math.max(...validUsers.map(user => user.Total)) : 0;

    data.forEach(row => {
        const isTop = (row.Total === topTotal && row.Total !== "Err");
        const topClass = isTop ? "top" : "";

        const invalidAtCoder = row.AtCoderUsername === "" || (row["A"] === "Err" && row["B"] === "Err" && row["C"] === "Err" && row["D"] === "Err" && row["E"] === "Err");
        const atCoderUsername = invalidAtCoder ? "N/A" : (row.AtCoderUsername || "-");

        const invalidCodeForces = row.CodeforcesUsername === "" || (row["CF-900"] === "Err" && row["CF-1000"] === "Err" && row["CF-1100"] === "Err" && row["CF-1200"] === "Err" && row["CF-1300"] === "Err" && row["CF-1400"] === "Err" && row["CF-1500"] === "Err" && row["CF-1600"] === "Err");
        const codeforcesUsername = invalidCodeForces ? "N/A" : (row.CodeforcesUsername || "-");

        // Define targets for each column
        const targets = {
            "A": 50,
            "B": 50,
            "CF-900": 30,
            "CF-1000": 30,
            "CF-1100": 30,
            "C": 50,
            "CF-1200": 30,
            "CF-1300": 30,
            "D": 75,
            "CF-1400": 40,
            "CF-1500": 50,
            "CF-1600": 50,
            "E": 75,
        };

        // Helper function to check if target is met and return appropriate class
        function getTargetClass(value, target) {
            if (value === "Err" || value === "-" || value === "N/A") return "";
            const numValue = parseInt(value) || 0;
            return numValue >= target ? "target-met" : "";
        }

        // Helper function to get display value
        function getDisplayValue(value) {
            if (value === "Err") return "N/A";
            if (value === "-") return "0";
            return value || "0";
        }

        html += `<tr class="${topClass}">
            <td>${atCoderUsername}</td>
            <td>${codeforcesUsername}</td>
            <td class="${getTargetClass(row["A"], targets["A"])}">${getDisplayValue(row["A"])}</td>
            <td class="${getTargetClass(row["B"], targets["B"])}">${getDisplayValue(row["B"])}</td>
            <td class="${getTargetClass(row["CF-900"], targets["CF-900"])}">${getDisplayValue(row["CF-900"])}</td>
            <td class="${getTargetClass(row["CF-1000"], targets["CF-1000"])}">${getDisplayValue(row["CF-1000"])}</td>
            <td class="${getTargetClass(row["CF-1100"], targets["CF-1100"])}">${getDisplayValue(row["CF-1100"])}</td>
            <td class="${getTargetClass(row["C"], targets["C"])}">${getDisplayValue(row["C"])}</td>
            <td class="${getTargetClass(row["CF-1200"], targets["CF-1200"])}">${getDisplayValue(row["CF-1200"])}</td>
            <td class="${getTargetClass(row["CF-1300"], targets["CF-1300"])}">${getDisplayValue(row["CF-1300"])}</td>
            <td class="${getTargetClass(row["D"], targets["D"])}">${getDisplayValue(row["D"])}</td>
            <td class="${getTargetClass(row["CF-1400"], targets["CF-1400"])}">${getDisplayValue(row["CF-1400"])}</td>
            <td class="${getTargetClass(row["CF-1500"], targets["CF-1500"])}">${getDisplayValue(row["CF-1500"])}</td>
            <td class="${getTargetClass(row["CF-1600"], targets["CF-1600"])}">${getDisplayValue(row["CF-1600"])}</td>
            <td class="${getTargetClass(row["E"], targets["E"])}">${getDisplayValue(row["E"])}</td>`;

        let displayTotal = 0;
        if (row.Total !== "Err") {
            const atcoderColumns = ["A", "B", "C", "D", "E"];
            const cfColumns = ["CF-900", "CF-1000", "CF-1100", "CF-1200", "CF-1300", "CF-1400", "CF-1500", "CF-1600"];

            atcoderColumns.forEach(col => {
                if (row[col] !== "Err" && row[col] !== "-" && row[col] && !isNaN(parseInt(row[col]))) {
                    displayTotal += parseInt(row[col]);
                }
            });

            cfColumns.forEach(col => {
                if (row[col] !== "Err" && row[col] !== "-" && !isNaN(parseInt(row[col]))) {
                    displayTotal += parseInt(row[col]);
                }
            });
        } else {
            displayTotal = "Err";
        }

        html += `<td>${displayTotal}</td></tr>`;
    });

    html += "</table>";

    tableContainer.innerHTML = html;
}

// ==================== TARGETS MODAL FUNCTIONALITY ====================

function showTargetsModal() {
    const modal = document.getElementById('targets-modal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function closeTargetsModal() {
    const modal = document.getElementById('targets-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Close modal when clicking outside
document.addEventListener('click', function(e) {
    const targetsModal = document.getElementById('targets-modal');
    if (e.target === targetsModal) {
        closeTargetsModal();
    }
});

// ==================== EXPORT TO EXCEL FUNCTIONALITY ====================

function exportToExcel() {
    const modal = document.getElementById('date-modal');
    const dateInput = document.getElementById('export-date');

    if (!modal || !dateInput) {
        alert('Export modal not found. Please refresh the page.');
        return;
    }

    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;

    modal.style.display = 'flex';
}

function closeDateModal() {
    const modal = document.getElementById('date-modal');
    const statusDiv = document.getElementById('export-status');

    if (modal) modal.style.display = 'none';
    if (statusDiv) {
        statusDiv.className = 'export-status';
        statusDiv.textContent = '';
    }
}

async function processExport() {
    const dateInput = document.getElementById('export-date');
    const statusDiv = document.getElementById('export-status');

    if (!dateInput || !dateInput.value) {
        if (statusDiv) {
            statusDiv.className = 'export-status error';
            statusDiv.textContent = 'Please select a date!';
        }
        return;
    }

    const selectedDate = new Date(dateInput.value);
    const formattedDate = formatDateForDisplay(selectedDate);

    if (statusDiv) {
        statusDiv.className = 'export-status loading';
        statusDiv.textContent = 'Fetching submission data... Please wait.';
    }

    try {
        // Get selected users for export
        const usersForExport = getSelectedUsersForExport();

        if (usersForExport.length === 0) {
            if (statusDiv) {
                statusDiv.className = 'export-status error';
                statusDiv.textContent = 'No users selected! Please select users first.';
            }
            return;
        }

        // Fetch submissions for all users for the selected date
        const allUserData = await fetchAllUserSubmissionsForDate(usersForExport, selectedDate);

        // Generate and download Excel
        generateExcelFile(allUserData, formattedDate);

        if (statusDiv) {
            statusDiv.className = 'export-status success';
            statusDiv.textContent = 'Export successful! File downloaded.';
        }

        setTimeout(() => {
            closeDateModal();
        }, 1500);

    } catch (error) {
        console.error('Export error:', error);
        if (statusDiv) {
            statusDiv.className = 'export-status error';
            statusDiv.textContent = 'Error fetching data: ' + error.message;
        }
    }
}

function formatDateForDisplay(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
}

function getSelectedUsersForExport() {
    const users = [];

    selectedUsers.forEach(username => {
        if (userMapping[username]) {
            users.push({
                name: username,
                atcoder: userMapping[username].atcoder || '',
                codeforces: userMapping[username].codeforces || ''
            });
        }
    });

    return users;
}

async function fetchAllUserSubmissionsForDate(users, targetDate) {
    const allUserData = [];

    // Fetch AtCoder problem difficulties once
    let problemModels = {};
    try {
        const problemsResponse = await fetch('https://kenkoooo.com/atcoder/resources/problem-models.json');
        if (problemsResponse.ok) {
            problemModels = await problemsResponse.json();
        }
    } catch (e) {
        console.error('Failed to fetch AtCoder problem models:', e);
    }

    for (const user of users) {
        const userData = {
            name: user.name,
            date: formatDateForDisplay(targetDate),
            submissions: {
                atcoder: [],
                codeforces: []
            },
            ratingGroups: {}
        };

        // Fetch AtCoder submissions
        if (user.atcoder) {
            try {
                const atcoderSubs = await fetchAtCoderSubmissionsForDate(user.atcoder, targetDate, problemModels);
                userData.submissions.atcoder = atcoderSubs;
            } catch (e) {
                console.error(`AtCoder fetch error for ${user.atcoder}:`, e);
            }
        }

        // Fetch CodeForces submissions
        if (user.codeforces) {
            try {
                const cfSubs = await fetchCodeForcesSubmissionsForDate(user.codeforces, targetDate);
                userData.submissions.codeforces = cfSubs;
            } catch (e) {
                console.error(`CodeForces fetch error for ${user.codeforces}:`, e);
            }
        }

        // Group submissions by rating
        userData.ratingGroups = groupSubmissionsByRating(userData.submissions);

        allUserData.push(userData);
    }

    return allUserData;
}

// async function fetchAtCoderSubmissionsForDate(username, targetDate, problemModels) {
//     const url = `https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${username}&from_second=0`;

//     const response = await fetch(url);
//     if (!response.ok) throw new Error('AtCoder API error');

//     const submissions = await response.json();

//     // Set target date boundaries
//     const targetStart = new Date(targetDate);
//     targetStart.setHours(0, 0, 0, 0);
//     const targetEnd = new Date(targetDate);
//     targetEnd.setHours(23, 59, 59, 999);

//     const targetStartUnix = Math.floor(targetStart.getTime() / 1000);
//     const targetEndUnix = Math.floor(targetEnd.getTime() / 1000);

//     // Filter for accepted submissions on the target date
//     const acceptedSubs = submissions.filter(sub => {
//         return sub.result === 'AC' && 
//                sub.epoch_second >= targetStartUnix && 
//                sub.epoch_second <= targetEndUnix;
//     });

//     // Remove duplicates (keep first AC per problem)
//     const seenProblems = new Set();
//     const uniqueSubs = [];

//     for (const sub of acceptedSubs) {
//         if (!seenProblems.has(sub.problem_id)) {
//             seenProblems.add(sub.problem_id);

//             // Get rating/difficulty
//             const difficulty = problemModels[sub.problem_id]?.difficulty;
//             const rating = typeof difficulty === 'number' ? Math.round(difficulty) : 'Unrated';

//             uniqueSubs.push({
//                 platform: 'AtCoder',
//                 problem_id: sub.problem_id,
//                 contest_id: sub.contest_id,
//                 rating: rating,
//                 link: `https://atcoder.jp/contests/${sub.contest_id}/tasks/${sub.problem_id}`,
//                 submission_link: `https://atcoder.jp/contests/${sub.contest_id}/submissions/${sub.id}`,
//                 time: new Date(sub.epoch_second * 1000).toLocaleTimeString()
//             });
//         }
//     }

//     return uniqueSubs;
// }

// Helper function to derive AtCoder rating from problem ID when API returns negative/missing values
function getAtCoderRatingFromProblemId(problemId) {
    // Extract problem level from problem_id (e.g., "abc123_a" -> "A")
    const match = problemId.match(/_([a-h]|ex)$/i);
    if (match) {
        const level = match[1].toUpperCase();
        // Approximate rating ranges for AtCoder Beginner Contest problems
        const ratingMap = {
            'A': 'A (100)',
            'B': 'B (200)',
            'C': 'C (300)',
            'D': 'D (400)',
            'E': 'E (500)',
            'F': 'F (600)',
            'G': 'G (800)',
            'H': 'H (1000)',
            'EX': 'Ex (1200)'
        };
        return ratingMap[level] || level;
    }
    return 'Unrated';
}

async function fetchAtCoderSubmissionsForDate(username, targetDate, problemModels) {
    const url = `https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${username}&from_second=0`;

    const response = await fetch(url);
    if (!response.ok) throw new Error('AtCoder API error');

    const submissions = await response.json();

    // Set target date boundaries
    const targetStart = new Date(targetDate);
    targetStart.setHours(0, 0, 0, 0);
    const targetEnd = new Date(targetDate);
    targetEnd.setHours(23, 59, 59, 999);

    const targetStartUnix = Math.floor(targetStart.getTime() / 1000);
    const targetEndUnix = Math.floor(targetEnd.getTime() / 1000);

    // Filter for accepted submissions on the target date
    const acceptedSubs = submissions.filter(sub => {
        return sub.result === 'AC' &&
            sub.epoch_second >= targetStartUnix &&
            sub.epoch_second <= targetEndUnix;
    });

    // Remove duplicates (keep first AC per problem)
    const seenProblems = new Set();
    const uniqueSubs = [];

    for (const sub of acceptedSubs) {
        if (!seenProblems.has(sub.problem_id)) {
            seenProblems.add(sub.problem_id);

            // Get rating/difficulty - handle negative values
            const difficulty = problemModels[sub.problem_id]?.difficulty;
            let rating;

            if (typeof difficulty === 'number') {
                // Convert negative ratings to a more meaningful display
                // AtCoder's internal difficulty can be negative for easy problems
                // We'll show the absolute value with a note, or map to problem level
                if (difficulty < 0) {
                    // For negative difficulties, derive rating from problem ID suffix
                    rating = getAtCoderRatingFromProblemId(sub.problem_id);
                } else {
                    rating = Math.round(difficulty);
                }
            } else {
                // Fallback: derive from problem ID
                rating = getAtCoderRatingFromProblemId(sub.problem_id);
            }

            uniqueSubs.push({
                platform: 'AtCoder',
                problem_id: sub.problem_id,
                contest_id: sub.contest_id,
                rating: rating,
                link: `https://atcoder.jp/contests/${sub.contest_id}/tasks/${sub.problem_id}`,
                submission_link: `https://atcoder.jp/contests/${sub.contest_id}/submissions/${sub.id}`,
                time: new Date(sub.epoch_second * 1000).toLocaleTimeString()
            });
        }
    }

    return uniqueSubs;
}





async function fetchCodeForcesSubmissionsForDate(username, targetDate) {
    const url = `https://codeforces.com/api/user.status?handle=${username}&from=1&count=1000`;

    const response = await fetch(url);
    if (!response.ok) throw new Error('CodeForces API error');

    const data = await response.json();
    if (data.status !== 'OK') throw new Error('CodeForces API returned error');

    const submissions = data.result;

    // Set target date boundaries
    const targetStart = new Date(targetDate);
    targetStart.setHours(0, 0, 0, 0);
    const targetEnd = new Date(targetDate);
    targetEnd.setHours(23, 59, 59, 999);

    const targetStartUnix = Math.floor(targetStart.getTime() / 1000);
    const targetEndUnix = Math.floor(targetEnd.getTime() / 1000);

    // Filter for accepted submissions on the target date
    const acceptedSubs = submissions.filter(sub => {
        return sub.verdict === 'OK' &&
            sub.creationTimeSeconds >= targetStartUnix &&
            sub.creationTimeSeconds <= targetEndUnix;
    });

    // Remove duplicates (keep first AC per problem)
    const seenProblems = new Set();
    const uniqueSubs = [];

    for (const sub of acceptedSubs) {
        const problemKey = `${sub.contestId}-${sub.problem.index}`;
        if (!seenProblems.has(problemKey)) {
            seenProblems.add(problemKey);

            const rating = sub.problem.rating || 'Unrated';

            uniqueSubs.push({
                platform: 'CodeForces',
                problem_id: problemKey,
                problem_name: sub.problem.name,
                rating: rating,
                link: `https://codeforces.com/problemset/problem/${sub.contestId}/${sub.problem.index}`,
                submission_link: `https://codeforces.com/contest/${sub.contestId}/submission/${sub.id}`,
                time: new Date(sub.creationTimeSeconds * 1000).toLocaleTimeString()
            });
        }
    }

    return uniqueSubs;
}

function groupSubmissionsByRating(submissions) {
    const groups = {};

    // Process AtCoder submissions
    submissions.atcoder.forEach(sub => {
        const ratingKey = `AtCoder ${sub.rating}`;
        if (!groups[ratingKey]) {
            groups[ratingKey] = [];
        }
        groups[ratingKey].push(sub);
    });

    // Process CodeForces submissions
    submissions.codeforces.forEach(sub => {
        const ratingKey = `CF ${sub.rating}`;
        if (!groups[ratingKey]) {
            groups[ratingKey] = [];
        }
        groups[ratingKey].push(sub);
    });

    return groups;
}

// function generateExcelFile(allUserData, dateStr) {
//     // Build XML for Excel format (Excel 2003 XML Spreadsheet)
//     let xml = `<?xml version="1.0" encoding="UTF-8"?>
// <?mso-application progid="Excel.Sheet"?>
// <Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
//  xmlns:o="urn:schemas-microsoft-com:office:office"
//  xmlns:x="urn:schemas-microsoft-com:office:excel"
//  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
//  xmlns:html="http://www.w3.org/TR/REC-html40">
// <Styles>
//   <Style ss:ID="Default" ss:Name="Normal">
//     <Alignment ss:Vertical="Bottom"/>
//     <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#000000"/>
//   </Style>
//   <Style ss:ID="Header">
//     <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
//     <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
//     <Interior ss:Color="#4472C4" ss:Pattern="Solid"/>
//   </Style>
//   <Style ss:ID="UserHeader">
//     <Alignment ss:Horizontal="Left" ss:Vertical="Center"/>
//     <Font ss:FontName="Calibri" ss:Size="14" ss:Bold="1" ss:Color="#000000"/>
//     <Interior ss:Color="#70AD47" ss:Pattern="Solid"/>
//   </Style>
//   <Style ss:ID="SubHeader">
//     <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
//     <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#000000"/>
//     <Interior ss:Color="#FFC000" ss:Pattern="Solid"/>
//   </Style>
//   <Style ss:ID="Link">
//     <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#0563C1" ss:Underline="Single"/>
//   </Style>
// </Styles>`;

//     // Create a summary sheet
//     xml += `
// <Worksheet ss:Name="Summary">
// <Table ss:DefaultColumnWidth="100">
// <Column ss:Width="150"/>
// <Column ss:Width="100"/>
// <Column ss:Width="120"/>
// <Column ss:Width="80"/>
// <Row>
//   <Cell ss:StyleID="UserHeader"><Data ss:Type="String">Daily Submissions Report - ${escapeXml(dateStr)}</Data></Cell>
// </Row>
// <Row></Row>
// <Row>
//   <Cell ss:StyleID="Header"><Data ss:Type="String">User</Data></Cell>
//   <Cell ss:StyleID="Header"><Data ss:Type="String">AtCoder Count</Data></Cell>
//   <Cell ss:StyleID="Header"><Data ss:Type="String">CodeForces Count</Data></Cell>
//   <Cell ss:StyleID="Header"><Data ss:Type="String">Total</Data></Cell>
// </Row>`;

//     allUserData.forEach(userData => {
//         const atcoderCount = userData.submissions.atcoder.length;
//         const cfCount = userData.submissions.codeforces.length;
//         const total = atcoderCount + cfCount;

//         xml += `
// <Row>
//   <Cell><Data ss:Type="String">${escapeXml(userData.name)}</Data></Cell>
//   <Cell><Data ss:Type="Number">${atcoderCount}</Data></Cell>
//   <Cell><Data ss:Type="Number">${cfCount}</Data></Cell>
//   <Cell><Data ss:Type="Number">${total}</Data></Cell>
// </Row>`;
//     });

//     xml += `
// </Table>
// </Worksheet>`;

//     // Create individual sheets for each user
//     allUserData.forEach(userData => {
//         // Sanitize sheet name: remove invalid characters and limit to 31 chars
//         const sheetName = sanitizeSheetName(userData.name);

//         xml += `
// <Worksheet ss:Name="${escapeXml(sheetName)}">
// <Table ss:DefaultColumnWidth="120">
// <Column ss:Width="80"/>
// <Column ss:Width="150"/>
// <Column ss:Width="80"/>
// <Column ss:Width="300"/>
// <Column ss:Width="300"/>
// <Column ss:Width="100"/>`;

//         // Title row
//         xml += `
// <Row>
//   <Cell ss:StyleID="UserHeader"><Data ss:Type="String">${escapeXml(userData.name)} - ${escapeXml(userData.date)}</Data></Cell>
// </Row>
// <Row></Row>`;

//         // Rating breakdown section
//         const categories = Object.keys(userData.ratingGroups).sort((a, b) => {
//             const aNum = parseInt(a.replace(/\D/g, '')) || 0;
//             const bNum = parseInt(b.replace(/\D/g, '')) || 0;
//             return aNum - bNum;
//         });

//         if (categories.length > 0) {
//             // Header row for ratings
//             xml += `
// <Row>`;
//             categories.forEach(cat => {
//                 xml += `
//   <Cell ss:StyleID="SubHeader"><Data ss:Type="String">${escapeXml(cat)}</Data></Cell>`;
//             });
//             xml += `
//   <Cell ss:StyleID="SubHeader"><Data ss:Type="String">Total</Data></Cell>
// </Row>`;

//             // Counts row
//             xml += `
// <Row>`;
//             let total = 0;
//             categories.forEach(cat => {
//                 const count = userData.ratingGroups[cat]?.length || 0;
//                 total += count;
//                 xml += `
//   <Cell><Data ss:Type="Number">${count}</Data></Cell>`;
//             });
//             xml += `
//   <Cell><Data ss:Type="Number">${total}</Data></Cell>
// </Row>`;
//         } else {
//             xml += `
// <Row>
//   <Cell><Data ss:Type="String">No submissions on this date</Data></Cell>
// </Row>`;
//         }

//         // Empty rows
//         xml += `
// <Row></Row>
// <Row></Row>`;

//         // Detailed submissions header
//         xml += `
// <Row>
//   <Cell ss:StyleID="Header"><Data ss:Type="String">Platform</Data></Cell>
//   <Cell ss:StyleID="Header"><Data ss:Type="String">Problem ID</Data></Cell>
//   <Cell ss:StyleID="Header"><Data ss:Type="String">Rating</Data></Cell>
//   <Cell ss:StyleID="Header"><Data ss:Type="String">Problem Link</Data></Cell>
//   <Cell ss:StyleID="Header"><Data ss:Type="String">Submission Link</Data></Cell>
//   <Cell ss:StyleID="Header"><Data ss:Type="String">Time</Data></Cell>
// </Row>`;

//         // All submissions
//         const allSubs = [...userData.submissions.atcoder, ...userData.submissions.codeforces];

//         if (allSubs.length === 0) {
//             xml += `
// <Row>
//   <Cell><Data ss:Type="String">No submissions on this date</Data></Cell>
// </Row>`;
//         } else {
//             allSubs.forEach(sub => {
//                 const ratingValue = typeof sub.rating === 'number' ? sub.rating : sub.rating;
//                 const ratingType = typeof sub.rating === 'number' ? 'Number' : 'String';

//                 xml += `
// <Row>
//   <Cell><Data ss:Type="String">${escapeXml(sub.platform)}</Data></Cell>
//   <Cell><Data ss:Type="String">${escapeXml(sub.problem_id)}</Data></Cell>
//   <Cell><Data ss:Type="${ratingType}">${escapeXml(String(ratingValue))}</Data></Cell>
//   <Cell ss:StyleID="Link"><Data ss:Type="String">${escapeXml(sub.link)}</Data></Cell>
//   <Cell ss:StyleID="Link"><Data ss:Type="String">${escapeXml(sub.submission_link)}</Data></Cell>
//   <Cell><Data ss:Type="String">${escapeXml(sub.time)}</Data></Cell>
// </Row>`;
//             });
//         }

//         xml += `
// </Table>
// </Worksheet>`;
//     });

//     xml += `
// </Workbook>`;

//     // Download the file
//     const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8' });
//     const link = document.createElement('a');
//     link.href = URL.createObjectURL(blob);
//     link.download = `submissions_${dateStr.replace(/-/g, '_')}.xls`;
//     //link.download = `submissions_${dateStr.replace(/-/g, '_')}.xml`;  // Changed from .xls to .xml
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);

//     // Clean up the object URL
//     setTimeout(() => {
//         URL.revokeObjectURL(link.href);
//     }, 100);
// }

function generateExcelFile(allUserData, dateStr) {
    // Create a new workbook
    const wb = XLSX.utils.book_new();

    // ============ SUMMARY SHEET ============
    const summaryData = [
        [`Daily Submissions Report - ${dateStr}`],
        [], // Empty row
        ['User', 'AtCoder Count', 'CodeForces Count', 'Total']
    ];

    allUserData.forEach(userData => {
        const atcoderCount = userData.submissions.atcoder.length;
        const cfCount = userData.submissions.codeforces.length;
        const total = atcoderCount + cfCount;
        summaryData.push([userData.name, atcoderCount, cfCount, total]);
    });

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);

    // Set column widths for summary sheet
    summarySheet['!cols'] = [{
            wch: 20
        }, // User
        {
            wch: 15
        }, // AtCoder Count
        {
            wch: 18
        }, // CodeForces Count
        {
            wch: 10
        } // Total
    ];

    // Merge cells for title
    summarySheet['!merges'] = [{
            s: {
                r: 0,
                c: 0
            },
            e: {
                r: 0,
                c: 3
            }
        } // Merge A1:D1 for title
    ];

    XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

    // ============ INDIVIDUAL USER SHEETS ============
    allUserData.forEach(userData => {
        const sheetData = [];

        // Title row
        sheetData.push([`${userData.name} - ${userData.date}`]);
        sheetData.push([]); // Empty row

        // Rating breakdown section
        const categories = Object.keys(userData.ratingGroups).sort((a, b) => {
            const aNum = parseInt(a.replace(/\D/g, '')) || 0;
            const bNum = parseInt(b.replace(/\D/g, '')) || 0;
            return aNum - bNum;
        });

        if (categories.length > 0) {
            // Rating categories header
            const ratingHeader = [...categories, 'Total'];
            sheetData.push(ratingHeader);

            // Rating counts
            let total = 0;
            const counts = categories.map(cat => {
                const count = userData.ratingGroups[cat]?.length || 0;
                total += count;
                return count;
            });
            counts.push(total);
            sheetData.push(counts);
        } else {
            sheetData.push(['No submissions on this date']);
        }

        sheetData.push([]); // Empty row
        sheetData.push([]); // Empty row

        // Detailed submissions header
        sheetData.push(['Platform', 'Problem ID', 'Rating', 'Problem Link', 'Submission Link', 'Time']);

        // All submissions
        const allSubs = [...userData.submissions.atcoder, ...userData.submissions.codeforces];

        if (allSubs.length === 0) {
            sheetData.push(['No submissions on this date']);
        } else {
            allSubs.forEach(sub => {
                sheetData.push([
                    sub.platform,
                    sub.problem_id,
                    sub.rating,
                    sub.link,
                    sub.submission_link,
                    sub.time
                ]);
            });
        }

        const userSheet = XLSX.utils.aoa_to_sheet(sheetData);

        // Set column widths
        userSheet['!cols'] = [{
                wch: 12
            }, // Platform
            {
                wch: 20
            }, // Problem ID
            {
                wch: 15
            }, // Rating
            {
                wch: 50
            }, // Problem Link
            {
                wch: 50
            }, // Submission Link
            {
                wch: 12
            } // Time
        ];

        // Sanitize sheet name
        const sheetName = sanitizeSheetName(userData.name);
        XLSX.utils.book_append_sheet(wb, userSheet, sheetName);
    });

    // Generate the Excel file and trigger download
    const fileName = `submissions_${dateStr.replace(/-/g, '_')}.xlsx`;
    XLSX.writeFile(wb, fileName);
}



// Replace the escapeXml function with this improved version
// function escapeXml(str) {
//     if (str === null || str === undefined) return '';
//     return String(str)
//         .replace(/&/g, '&amp;')
//         .replace(/</g, '&lt;')
//         .replace(/>/g, '&gt;')
//         .replace(/"/g, '&quot;')
//         .replace(/'/g, '&apos;')
//         .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ''); // Remove invalid XML characters
// }


// Add this new helper function for sanitizing sheet names
// function sanitizeSheetName(name) {
//     if (!name) return 'Sheet';

//     // Remove invalid characters for Excel sheet names: \ / ? * [ ] :
//     let sanitized = String(name)
//         .replace(/[\\\/?*\[\]:]/g, '')
//         .replace(/'/g, '')
//         .trim();

//     // Excel sheet names cannot be empty or just spaces
//     if (!sanitized) {
//         sanitized = 'Sheet';
//     }

//     // Excel sheet names are limited to 31 characters
//     if (sanitized.length > 31) {
//         sanitized = sanitized.substring(0, 31);
//     }

//     return sanitized;
// }

function sanitizeSheetName(name) {
    if (!name) return 'Sheet';

    // Remove invalid characters for Excel sheet names: \ / ? * [ ] :
    let sanitized = String(name)
        .replace(/[\\\/?*\[\]:]/g, '')
        .replace(/'/g, '')
        .trim();

    // Excel sheet names cannot be empty or just spaces
    if (!sanitized) {
        sanitized = 'Sheet';
    }

    // Excel sheet names are limited to 31 characters
    if (sanitized.length > 31) {
        sanitized = sanitized.substring(0, 31);
    }

    return sanitized;
}



// ==================== LEGACY FUNCTIONS ====================

function generateUserProfiles() {
    const container = document.getElementById('user-profiles');
    if (!container) return;

    container.innerHTML = '';

    Object.keys(userMapping).forEach(username => {
        const profileEl = document.createElement('div');
        profileEl.className = 'user-profile';
        profileEl.dataset.username = username;
        profileEl.dataset.atcoder = userMapping[username].atcoder;
        profileEl.dataset.codeforces = userMapping[username].codeforces;

        const avatarEl = document.createElement('div');
        avatarEl.className = 'avatar';
        avatarEl.textContent = username.charAt(0).toUpperCase();

        const nameEl = document.createElement('div');
        nameEl.className = 'username';
        nameEl.textContent = username;

        if (userMapping[username].atcoder !== userMapping[username].codeforces) {
            const platformsEl = document.createElement('div');
            platformsEl.className = 'platform-usernames';
            platformsEl.innerHTML = `
                <span class="platform-tag atcoder-tag">AC: ${userMapping[username].atcoder}</span>
                <span class="platform-tag codeforces-tag">CF: ${userMapping[username].codeforces}</span>
            `;
            profileEl.appendChild(avatarEl);
            profileEl.appendChild(nameEl);
            profileEl.appendChild(platformsEl);
        } else {
            profileEl.appendChild(avatarEl);
            profileEl.appendChild(nameEl);
        }

        profileEl.addEventListener('click', function() {
            this.classList.toggle('selected');

            if (this.classList.contains('selected')) {
                selectedUsers.push(username);
            } else {
                selectedUsers = selectedUsers.filter(user => user !== username);
            }

            updateSelectAllStatus();
        });

        container.appendChild(profileEl);
    });
}

function filterProfiles() {
    const searchInput = document.getElementById('profile-search');
    if (!searchInput) return;

    const searchTerm = searchInput.value.toLowerCase();
    const profiles = document.querySelectorAll('.user-profile');

    profiles.forEach(profile => {
        const username = profile.dataset.username.toLowerCase();
        const atcoderId = profile.dataset.atcoder.toLowerCase();
        const codeforcesId = profile.dataset.codeforces.toLowerCase();

        if (username.includes(searchTerm) ||
            atcoderId.includes(searchTerm) ||
            codeforcesId.includes(searchTerm)) {
            profile.style.display = 'block';
        } else {
            profile.style.display = 'none';
        }
    });

    updateSelectAllStatus();
}

function updateSelectAllStatus() {
    const profiles = document.querySelectorAll('.user-profile');
    const visibleProfiles = Array.from(profiles).filter(p => p.style.display !== 'none');
    const selectedProfiles = visibleProfiles.filter(p => p.classList.contains('selected'));

    allSelected = visibleProfiles.length > 0 && visibleProfiles.length === selectedProfiles.length;

    const selectAllBtn = document.getElementById('select-all-btn');
    if (selectAllBtn) {
        selectAllBtn.textContent = allSelected ? 'Deselect All' : 'Select All';
    }
}

function toggleSelectAll() {
    const profiles = document.querySelectorAll('.user-profile');
    allSelected = !allSelected;

    const selectAllBtn = document.getElementById('select-all-btn');
    if (selectAllBtn) {
        selectAllBtn.textContent = allSelected ? 'Deselect All' : 'Select All';
    }

    selectedUsers = [];

    profiles.forEach(profile => {
        if (profile.style.display !== 'none') {
            if (allSelected) {
                profile.classList.add('selected');
                selectedUsers.push(profile.dataset.username);
            } else {
                profile.classList.remove('selected');
            }
        }
    });
}

function redirectToContestsPage() {
    window.location.href = 'contests.html';
}

// Attach handler to the contest button if it exists
document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('fetch-contest-button');
    if (btn) btn.addEventListener('click', redirectToContestsPage);
});
