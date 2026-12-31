import { auth, db } from "./firebase-config.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    onAuthStateChanged
} from
    "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

import {
    collection,
    doc,
    setDoc,
    getDoc,
    addDoc,
    query,
    orderBy,
    limit,
    onSnapshot,
    serverTimestamp
} from
    "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

/* DOM Elements */

const authContainer =
    document.getElementById("authContainer");

const chatApp =
    document.getElementById("chatApp");

const authForm =
    document.getElementById("authForm");

const username =
    document.getElementById("username");

const email =
    document.getElementById("email");

const password =
    document.getElementById("password");

const authTitle =
    document.getElementById("authTitle");

const authButton =
    document.getElementById("authButton");

const switchText =
    document.getElementById("switchText");

const switchMode =
    document.getElementById("switchMode");

const errorMessage =
    document.getElementById("errorMessage");

const currentUser =
    document.getElementById("currentUser");

const logoutBtn =
    document.getElementById("logoutBtn");

const userList =
    document.getElementById("userList");

const searchInput =
    document.getElementById("searchInput");

const welcomeScreen =
    document.getElementById("welcomeScreen");

const activeChat =
    document.getElementById("activeChat");

const chatName =
    document.getElementById("chatName");

const chatAvatar =
    document.getElementById("chatAvatar");

const messages =
    document.getElementById("messages");

const messageForm =
    document.getElementById("messageForm");

const messageInput =
    document.getElementById("messageInput");

/* Variables */

let isLogin = true;

let loggedInUser = null;

let selectedUser = null;

let currentChatId = null;

let allUsers = [];

let unsubscribeUsers = null;

let unsubscribeMessages = null;

/* Switch Login and Signup */

switchMode.addEventListener("click", (event) => {

    event.preventDefault();

    isLogin = !isLogin;

    username.hidden = isLogin;

    username.required = !isLogin;

    errorMessage.textContent = "";

    if (isLogin) {

        authTitle.textContent = "Login";

        authButton.textContent = "Login";

        switchText.textContent =
            "Don't have an account?";

        switchMode.textContent = "Sign up";

    } else {

        authTitle.textContent = "Sign Up";

        authButton.textContent =
            "Create Account";

        switchText.textContent =
            "Already have an account?";

        switchMode.textContent = "Login";

    }

});

/* Login and Signup */

authForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    errorMessage.textContent = "";

    authButton.disabled = true;

    try {

        if (isLogin) {

            await signInWithEmailAndPassword(
                auth,
                email.value.trim(),
                password.value
            );

        } else {

            const name = username.value.trim();

            if (!name) {
                throw new Error("Enter your name.");
            }

            const result =
                await createUserWithEmailAndPassword(
                    auth,
                    email.value.trim(),
                    password.value
                );

            await updateProfile(result.user, {
                displayName: name
            });

        }

        password.value = "";

    } catch (error) {

        errorMessage.textContent =
            getErrorMessage(error);

    } finally {

        authButton.disabled = false;

    }

});

/* Error Messages */

function getErrorMessage(error) {

    const errors = {

        "auth/invalid-email":
            "Enter a valid email.",

        "auth/invalid-credential":
            "Incorrect email or password.",

        "auth/email-already-in-use":
            "Email already registered.",

        "auth/weak-password":
            "Password must have at least 6 characters.",

        "auth/network-request-failed":
            "Check your internet connection."

    };

    return errors[error.code] || error.message;

}

/* Save User in Firestore */

async function saveUser(user) {

    const userRef = doc(db, "users", user.uid);

    const existingUser = await getDoc(userRef);

    if (!existingUser.exists()) {

        await setDoc(userRef, {

            name: user.displayName || "User",

            email: user.email,

            uid: user.uid

        });

    }

}

/* Check Login Status */

onAuthStateChanged(auth, async (user) => {

    if (unsubscribeUsers) {

        unsubscribeUsers();

        unsubscribeUsers = null;

    }

    if (unsubscribeMessages) {

        unsubscribeMessages();

        unsubscribeMessages = null;

    }

    loggedInUser = user;

    selectedUser = null;

    currentChatId = null;

    allUsers = [];

    if (user) {

        try {

            await saveUser(user);

            if (auth.currentUser?.uid !== user.uid) {
                return;
            }

            authContainer.style.display = "none";

            chatApp.style.display = "flex";

            currentUser.textContent =
                user.displayName || user.email;

            welcomeScreen.style.display = "flex";

            activeChat.style.display = "none";

            loadUsers();

        } catch (error) {

            errorMessage.textContent =
                "Unable to load account. Check Firestore rules.";

            console.error(error);

        }

    } else {

        authContainer.style.display = "block";

        chatApp.style.display = "none";

        messages.replaceChildren();

        userList.replaceChildren();

        searchInput.value = "";

    }

});

/* Load Registered Users */

function loadUsers() {

    unsubscribeUsers = onSnapshot(

        collection(db, "users"),

        (snapshot) => {

            allUsers = [];

            snapshot.forEach((document) => {

                const user = document.data();

                if (user.uid !== loggedInUser.uid) {

                    allUsers.push(user);

                }

            });

            displayUsers(allUsers);

        },

        (error) => {

            userList.textContent =
                "Unable to load users.";

            console.error(error);

        }

    );

}

/* Display User List */

function displayUsers(users) {

    userList.replaceChildren();

    if (users.length === 0) {

        userList.textContent = "No users found.";

        return;

    }

    users.forEach((user) => {

        const card = document.createElement("div");

        card.className = "user-card";

        if (selectedUser?.uid === user.uid) {

            card.classList.add("selected");

        }

        const avatar = document.createElement("div");

        avatar.className = "avatar";

        avatar.textContent =
            user.name.charAt(0).toUpperCase();

        const details = document.createElement("div");

        details.className = "user-details";

        const name = document.createElement("h4");

        name.textContent = user.name;

        const userEmail = document.createElement("p");

        userEmail.textContent = user.email;

        details.append(name, userEmail);

        card.append(avatar, details);

        card.addEventListener("click", () => {

            openChat(user);

        });

        userList.appendChild(card);

    });

}

/* Search Users */

searchInput.addEventListener("input", () => {

    const search =
        searchInput.value.toLowerCase().trim();

    const filteredUsers = allUsers.filter((user) => {

        return (
            user.name.toLowerCase().includes(search) ||
            user.email.toLowerCase().includes(search)
        );

    });

    displayUsers(filteredUsers);

});

/* Generate Private Chat ID */

function generateChatId(uid1, uid2) {

    return [uid1, uid2].sort().join("_");

}

/* Open Private Chat */

function openChat(user) {

    selectedUser = user;

    currentChatId = generateChatId(
        loggedInUser.uid,
        user.uid
    );

    welcomeScreen.style.display = "none";

    activeChat.style.display = "flex";

    chatName.textContent = user.name;

    chatAvatar.textContent =
        user.name.charAt(0).toUpperCase();

    displayUsers(allUsers);

    loadMessages(currentChatId);

}

/* Send Private Message */

messageForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const text = messageInput.value.trim();

    if (!text || !selectedUser || !loggedInUser) {

        return;

    }

    const chatId = currentChatId;

    const senderId = loggedInUser.uid;

    const receiverId = selectedUser.uid;

    messageInput.disabled = true;

    try {

        const chatRef = doc(db, "chats", chatId);

        const chatDocument = await getDoc(chatRef);

        if (!chatDocument.exists()) {

            await setDoc(chatRef, {

                members: [senderId, receiverId].sort()

            });

        }

        await addDoc(

            collection(db, "chats", chatId, "messages"),

            {

                text: text,

                senderId: senderId,

                receiverId: receiverId,

                createdAt: serverTimestamp()

            }

        );

        if (currentChatId === chatId) {

            messageInput.value = "";

        }

    } catch (error) {

        alert("Unable to send message.");

        console.error(error);

    } finally {

        messageInput.disabled = false;

        messageInput.focus();

    }

});

/* Receive Messages in Real Time */

function loadMessages(chatId) {

    if (unsubscribeMessages) {

        unsubscribeMessages();

    }

    messages.replaceChildren();

    const messageQuery = query(

        collection(
            db,
            "chats",
            chatId,
            "messages"
        ),

        orderBy("createdAt", "desc"),

        limit(100)

    );

    unsubscribeMessages = onSnapshot(

        messageQuery,

        (snapshot) => {

            messages.replaceChildren();

            if (snapshot.empty) {

                const notice =
                    document.createElement("p");

                notice.className = "chat-notice";

                notice.textContent =
                    "Start your private conversation ✨";

                messages.appendChild(notice);

            }

            const messageList = snapshot.docs.reverse();

            messageList.forEach((document) => {

                const data = document.data();

                displayMessage(

                    data,

                    data.senderId === loggedInUser.uid

                );

            });

            messages.scrollTop = messages.scrollHeight;

        },

        (error) => {

            messages.textContent =
                "Unable to load conversation.";

            console.error(error);

        }

    );

}

/* Display Message */

function displayMessage(data, isOwnMessage) {

    const messageDiv = document.createElement("div");

    messageDiv.className =
        isOwnMessage ? "message sent" : "message received";

    const messageText = document.createElement("div");

    messageText.className = "message-text";

    messageText.textContent = data.text;

    const time = document.createElement("span");

    time.className = "message-time";

    if (data.createdAt) {

        time.textContent =
            data.createdAt.toDate().toLocaleTimeString(
                [],
                {
                    hour: "2-digit",
                    minute: "2-digit"
                }
            );

    } else {

        time.textContent = "Sending...";

    }

    messageDiv.append(messageText, time);

    messages.appendChild(messageDiv);

}

/* Logout */

logoutBtn.addEventListener("click", async () => {

    try {

        await signOut(auth);

        username.value = "";

        email.value = "";

        password.value = "";

    } catch (error) {

        alert("Unable to logout.");

    }

});