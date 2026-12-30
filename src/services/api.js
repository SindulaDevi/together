
const API_BASE_URL =  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

// Common API request function for authenticated requests
async function taskRequest(endpoint, method = "GET", body = null) {
  const token = sessionStorage.getItem("togetherToken");

  if (!token) {
    throw new Error("Please log in to continue");
  }

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const options = {
    method,
    headers,
  };

  if (body !== null) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

  const text = await response.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    throw new Error(
      data?.message || data || `Request failed: ${response.status}`
    );
  }

  return data;
}

// REGISTER API
export async function registerUser(userData) {
  const response = await fetch(`${API_BASE_URL}/users/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Registration failed");
  }

  return data;
}

// LOGIN API
export async function loginUser(credentials) {
  const response = await fetch(`${API_BASE_URL}/users/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  return data;
}

// PROTECTED API
export async function getProtectedData() {
  return taskRequest("/test/protected");
}

// CREATE TASK API
export async function createTask(taskData) {
  return taskRequest("/tasks", "POST", taskData);
}

// GET MY TASKS API
export async function getMyTasks() {
  return taskRequest("/tasks");
}

// UPDATE TASK API
export async function updateTask(taskId, taskData) {
  return taskRequest(`/tasks/${taskId}`, "PUT", taskData);
}

// COMPLETE TASK API
export async function completeTask(taskId) {
  return taskRequest(`/tasks/${taskId}/complete`, "PATCH");
}

// DELETE TASK API
export async function deleteTask(taskId) {
  return taskRequest(`/tasks/${taskId}`, "DELETE");
}

// ===============================
// FRIENDS APIs
// ===============================

// Send a friend request
export async function sendFriendRequest(receiverEmail) {
  return taskRequest("/friends/requests", "POST", {
    receiverEmail,
  });
}

// Get received friend requests
export async function getReceivedFriendRequests() {
  return taskRequest("/friends/requests/received");
}

// Get sent friend requests
export async function getSentFriendRequests() {
  return taskRequest("/friends/requests/sent");
}

// Accept a friend request
export async function acceptFriendRequest(requestId) {
  return taskRequest(`/friends/requests/${requestId}/accept`, "PATCH");
}

// Reject a friend request
export async function rejectFriendRequest(requestId) {
  return taskRequest(`/friends/requests/${requestId}/reject`, "PATCH");
}

// Get accepted friends
export async function getMyFriends() {
  return taskRequest("/friends");
}

// REMOVE FRIEND API
export async function removeFriend(friendId) {
  return taskRequest(`/friends/${friendId}`, "DELETE");
}


// Shared Task APIs

export async function createSharedTask(taskData) {
  return taskRequest("/shared-tasks", "POST", taskData);
}

export async function getMySharedTasks() {
  return taskRequest("/shared-tasks");
}

export async function updateSharedTaskProgress(taskId, completed) {
  return taskRequest(
    `/shared-tasks/${taskId}/progress?completed=${completed}`,
    "PATCH"
  );
}


// EVENT APIs

export async function createEvent(eventData) {
  return taskRequest("/events", "POST", eventData);
}

export async function getMyEvents() {
  return taskRequest("/events");
}

export async function updateEvent(eventId, eventData) {
  return taskRequest(`/events/${eventId}`, "PUT", eventData);
}

export async function deleteEvent(eventId) {
  return taskRequest(`/events/${eventId}`, "DELETE");
}

// HISTORY API
export async function getMyHistory() {
  return taskRequest("/history");
}



// PERIOD TRACKER APIs

export async function getMyPeriods() {
  return taskRequest("/periods");
}

export async function createPeriod(periodData) {
  return taskRequest("/periods", "POST", periodData);
}

export async function updatePeriod(periodId, periodData) {
  return taskRequest(`/periods/${periodId}`, "PUT", periodData);
}

export async function deletePeriod(periodId) {
  return taskRequest(`/periods/${periodId}`, "DELETE");
}



// REMINDER APIs

export async function createReminder(reminderData) {
  return taskRequest("/reminders", "POST", reminderData);
}

export async function getMyReminders() {
  return taskRequest("/reminders");
}

export async function updateReminder(id, reminderData) {
  return taskRequest(`/reminders/${id}`, "PUT", reminderData);
}

export async function completeReminder(id, completed) {
  return taskRequest(
    `/reminders/${id}/complete?completed=${completed}`,
    "PATCH"
  );
}

export async function deleteReminder(id) {
  return taskRequest(`/reminders/${id}`, "DELETE");
}


// PROFILE UPDATE API
export async function updateMyProfile(profileData) {
  const data = await taskRequest("/users/me", "PUT", profileData);

  // Store the refreshed JWT returned by the backend
  if (data.token) {
    sessionStorage.setItem("togetherToken", data.token);
  }

  return data;
}

