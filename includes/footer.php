    <footer class="footer">
        <div class="container">
            <p>&copy; <?php echo date('Y'); ?> Pure Path - Your Health Tracker. All rights reserved.</p>
            <p>Empowering healthier lives through technology</p>
        </div>
    </footer>
    
    <script src="assets/js/main.js"></script>
    <?php if (isset($additional_js)): ?>
        <?php foreach ($additional_js as $js_file): ?>
            <script src="<?php echo $js_file; ?>"></script>
        <?php endforeach; ?>
    <?php endif; ?>
</body>
</html>