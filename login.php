<?php
$page_title = "Login - Pure Path";
include 'includes/header.php';
include 'connect.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    if (isset($_POST['signUp'])) {
        $firstName = $_POST['fName'];
        $lastName = $_POST['lName'];
        $email = $_POST['email'];
        $password = $_POST['password'];
        
        $checkEmail = "SELECT * FROM users WHERE email='$email'";
        $result = $conn->query($checkEmail);
        
        if ($result->num_rows > 0) {
            echo "<script>showNotification('Email already exists!', 'error');</script>";
        } else {
            $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
            $insertQuery = "INSERT INTO users(firstName, lastName, email, password) VALUES ('$firstName', '$lastName', '$email', '$hashedPassword')";
            
            if ($conn->query($insertQuery) === TRUE) {
                echo "<script>showNotification('Registration successful!', 'success');</script>";
            } else {
                echo "<script>showNotification('Error: " . $conn->error . "', 'error');</script>";
            }
        }
    }
    
    if (isset($_POST['signIn'])) {
        $email = $_POST['email'];
        $password = $_POST['password'];
        
        $sql = "SELECT * FROM users WHERE email='$email'";
        $result = $conn->query($sql);
        
        if ($result->num_rows > 0) {
            $row = $result->fetch_assoc();
            if (password_verify($password, $row['password'])) {
                $_SESSION['email'] = $row['email'];
                header("Location: dashboard.php");
                exit();
            } else {
                echo "<script>showNotification('Invalid password!', 'error');</script>";
            }
        } else {
            echo "<script>showNotification('No user found with this email!', 'error');</script>";
        }
    }
}
?>

<main class="container">
    <section class="hero">
        <h1>Welcome to Pure Path</h1>
        <p>Your journey to better health starts here</p>
    </section>

    <div class="form-container" id="signIn">
        <h2 style="text-align: center; color: #4a5568; margin-bottom: 2rem;">Sign In</h2>
        <form method="post">
            <div class="form-group">
                <label for="email">Email</label>
                <input type="email" name="email" id="email" required>
            </div>
            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" name="password" id="password" required>
            </div>
            <button type="submit" name="signIn" class="btn" style="width: 100%;">Sign In</button>
        </form>
        <div style="text-align: center; margin-top: 1rem;">
            <p>Don't have an account? <a href="#" onclick="toggleForms()" style="color: #667eea;">Sign Up</a></p>
        </div>
    </div>

    <div class="form-container" id="signUp" style="display: none;">
        <h2 style="text-align: center; color: #4a5568; margin-bottom: 2rem;">Create Account</h2>
        <form method="post">
            <div class="form-group">
                <label for="fName">First Name</label>
                <input type="text" name="fName" id="fName" required>
            </div>
            <div class="form-group">
                <label for="lName">Last Name</label>
                <input type="text" name="lName" id="lName" required>
            </div>
            <div class="form-group">
                <label for="email">Email</label>
                <input type="email" name="email" id="email" required>
            </div>
            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" name="password" id="password" required>
            </div>
            <button type="submit" name="signUp" class="btn" style="width: 100%;">Sign Up</button>
        </form>
        <div style="text-align: center; margin-top: 1rem;">
            <p>Already have an account? <a href="#" onclick="toggleForms()" style="color: #667eea;">Sign In</a></p>
        </div>
    </div>
</main>

<script>
function toggleForms() {
    const signIn = document.getElementById('signIn');
    const signUp = document.getElementById('signUp');
    
    if (signIn.style.display === 'none') {
        signIn.style.display = 'block';
        signUp.style.display = 'none';
    } else {
        signIn.style.display = 'none';
        signUp.style.display = 'block';
    }
}
</script>

<?php include 'includes/footer.php'; ?>