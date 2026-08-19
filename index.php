<?php
session_start();

// Redirect to dashboard if already logged in
if (isset($_SESSION['email'])) {
    header('Location: dashboard.php');
    exit();
}

// Redirect to login page
header('Location: login.php');
exit();
?>