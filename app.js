// Global variables
let cart = [];
let wishlist = [];

// Auth state observer
auth.onAuthStateChanged((user) => {
  if (user) {
    // User is signed in
    document.getElementById('loginBtn').style.display = 'none';
    document.getElementById('userMenu').style.display = 'block';
    document.getElementById('userDisplayName').textContent = user.displayName || user.email.split('@')[0];

    // Load user data from database
    loadUserData(user.uid);

    showNotification('Welcome back, ' + (user.displayName || 'User') + '!', 'success');
  } else {
    // User is signed out
    document.getElementById('loginBtn').style.display = 'block';
    document.getElementById('userMenu').style.display = 'none';

    // Load local cart
    loadLocalCart();
  }
});

// Modal functions
function openModal() {
  document.getElementById('authModal').style.display = 'block';
}

function closeModal() {
  document.getElementById('authModal').style.display = 'none';
  clearErrors();
}

function switchTab(tab) {
  if (tab === 'login') {
    document.getElementById('loginTab').classList.add('active');
    document.getElementById('signupTab').classList.remove('active');
    document.getElementById('loginForm').classList.add('active');
    document.getElementById('signupForm').classList.remove('active');
  } else {
    document.getElementById('signupTab').classList.add('active');
    document.getElementById('loginTab').classList.remove('active');
    document.getElementById('signupForm').classList.add('active');
    document.getElementById('loginForm').classList.remove('active');
  }
  clearErrors();
}

function clearErrors() {
  document.getElementById('loginError').textContent = '';
  document.getElementById('signupError').textContent = '';
}

// Login function
function login() {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  if (!email || !password) {
    document.getElementById('loginError').textContent = 'Please fill in all fields';
    return;
  }

  auth.signInWithEmailAndPassword(email, password)
    .then((userCredential) => {
      closeModal();
      clearErrors();
    })
    .catch((error) => {
      document.getElementById('loginError').textContent = error.message;
    });
}

// Signup function
function signup() {
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  const phone = document.getElementById('signupPhone').value;
  const address = document.getElementById('signupAddress').value;

  if (!name || !email || !password || !phone || !address) {
    document.getElementById('signupError').textContent = 'Please fill in all fields';
    return;
  }

  auth.createUserWithEmailAndPassword(email, password)
    .then((userCredential) => {
      // Update profile with display name
      return userCredential.user.updateProfile({
        displayName: name
      }).then(() => {
        // Save additional user data to database
        return database.ref('users/' + userCredential.user.uid).set({
          name: name,
          email: email,
          phone: phone,
          address: address,
          createdAt: new Date().toISOString()
        });
      });
    })
    .then(() => {
      closeModal();
      clearErrors();
      showNotification('Account created successfully!', 'success');
    })
    .catch((error) => {
      document.getElementById('signupError').textContent = error.message;
    });
}

// Logout function
function logout() {
  auth.signOut().then(() => {
    showNotification('Logged out successfully', 'success');
    cart = [];
    updateCartCount();
  }).catch((error) => {
    showNotification(error.message, 'error');
  });
}

// Load user data from database
function loadUserData(userId) {
  database.ref('users/' + userId).once('value')
    .then((snapshot) => {
      const userData = snapshot.val();
      if (userData) {
        // Load user's cart
        if (userData.cart) {
          cart = userData.cart;
          updateCartCount();
        }
        // Load user's wishlist
        if (userData.wishlist) {
          wishlist = userData.wishlist;
        }
      }
    })
    .catch((error) => {
      console.error('Error loading user data:', error);
    });
}

// Cart functions
function addToCart(productId, productName, price) {
  const user = auth.currentUser;

  if (!user) {
    showNotification('Please login to add items to cart', 'error');
    openModal();
    return;
  }

  const cartItem = {
    id: productId,
    name: productName,
    price: price,
    quantity: 1,
    addedAt: new Date().toISOString()
  };

  // Check if item already exists in cart
  const existingItemIndex = cart.findIndex(item => item.id === productId);

  if (existingItemIndex >= 0) {
    cart[existingItemIndex].quantity += 1;
  } else {
    cart.push(cartItem);
  }

  // Save to database
  database.ref('users/' + user.uid + '/cart').set(cart)
    .then(() => {
      updateCartCount();
      showNotification(productName + ' added to cart!', 'success');
    })
    .catch((error) => {
      showNotification(error.message, 'error');
    });
}

function updateCartCount() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  document.getElementById('cartCount').textContent = count;
}

// Wishlist function
function addToWishlist(productId) {
  const user = auth.currentUser;

  if (!user) {
    showNotification('Please login to add items to wishlist', 'error');
    openModal();
    return;
  }

  if (!wishlist.includes(productId)) {
    wishlist.push(productId);

    database.ref('users/' + user.uid + '/wishlist').set(wishlist)
      .then(() => {
        showNotification('Added to wishlist!', 'success');
      })
      .catch((error) => {
        showNotification(error.message, 'error');
      });
  } else {
    showNotification('Item already in wishlist', 'error');
  }
}

// Load local cart for non-logged in users
function loadLocalCart() {
  const localCart = localStorage.getItem('cart');
  if (localCart) {
    cart = JSON.parse(localCart);
    updateCartCount();
  }
}

// Notification function
function showNotification(message, type) {
  const notification = document.getElementById('notification');
  const messageSpan = document.getElementById('notificationMessage');

  notification.className = 'notification ' + type;
  messageSpan.textContent = message;
  notification.style.display = 'block';

  setTimeout(() => {
    notification.style.display = 'none';
  }, 3000);
}

// Newsletter subscription
function subscribeNewsletter() {
  const email = document.getElementById('newsletterEmail').value;

  if (!email) {
    showNotification('Please enter your email', 'error');
    return;
  }

  // Save to database
  database.ref('newsletter/' + Date.now()).set({
    email: email,
    subscribedAt: new Date().toISOString()
  })
    .then(() => {
      showNotification('Successfully subscribed to newsletter!', 'success');
      document.getElementById('newsletterEmail').value = '';
    })
    .catch((error) => {
      showNotification(error.message, 'error');
    });
}

// Profile functions
function showProfile() {
  const user = auth.currentUser;
  if (user) {
    alert('Profile feature coming soon!');
  }
}

function showOrders() {
  alert('Orders feature coming soon!');
}

function showWishlist() {
  alert('Wishlist feature coming soon!');
}

// Close modal when clicking outside
window.onclick = function (event) {
  const modal = document.getElementById('authModal');
  if (event.target === modal) {
    closeModal();
  }
}

// Initialize
window.onload = function () {
  loadLocalCart();
}