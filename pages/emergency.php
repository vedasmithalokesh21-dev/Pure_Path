<?php
$page_title = "Emergency Support - Pure Path";
include '../includes/header.php';

if (!isset($_SESSION['email'])) {
    header('Location: ../login.php');
    exit();
}
?>

<main class="container">
    <section class="hero" style="background: linear-gradient(135deg, #e53e3e 0%, #c53030 100%);">
        <h1><i class="fas fa-exclamation-triangle"></i> Emergency Crisis & SOS Hub</h1>
        <p>Manage emergency contacts and trigger instant crisis alerts</p>
    </section>

    <div style="text-align: center; margin: 2rem 0;">
        <button onclick="triggerEmergency()" class="btn" style="background: #e53e3e; font-size: 1.5rem; padding: 1.5rem 3rem; border-radius: 50px; box-shadow: 0 10px 25px rgba(229, 62, 62, 0.4);">
            <i class="fas fa-bell"></i> TRIGGER EMERGENCY ALERT
        </button>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin: 2rem 0;">
        <div style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem;">
            <h3><i class="fas fa-user-plus"></i> Add Emergency Contact</h3>
            <form id="contactForm" style="margin-top: 1rem;">
                <div class="form-group">
                    <label for="contactName">Full Name</label>
                    <input type="text" id="contactName" placeholder="e.g. Jane Doe" required style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e0; border-radius: 8px;">
                </div>
                <div class="form-group" style="margin-top: 1rem;">
                    <label for="contactPhone">Phone Number</label>
                    <input type="tel" id="contactPhone" placeholder="e.g. +1234567890" required style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e0; border-radius: 8px;">
                </div>
                <div class="form-group" style="margin-top: 1rem;">
                    <label for="contactRelation">Relationship</label>
                    <select id="contactRelation" style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e0; border-radius: 8px;">
                        <option value="Family">Family</option>
                        <option value="Friend">Friend</option>
                        <option value="Doctor">Doctor / Caregiver</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
                <button type="submit" class="btn" style="width: 100%; margin-top: 1rem;">
                    <i class="fas fa-save"></i> Save Emergency Contact
                </button>
            </form>
        </div>

        <div style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem;">
            <h3><i class="fas fa-address-book"></i> Registered Emergency Contacts</h3>
            <div id="contactsDisplay" style="margin-top: 1rem;">
                <!-- Dynamically loaded -->
            </div>
        </div>
    </div>
</main>

<div id="emergencyModal" style="display: none; position: fixed; top:0; left:0; width:100%; height:100%; background: rgba(0,0,0,0.8); z-index: 99999; justify-content: center; align-items: center;">
    <div style="background: white; border-radius: 15px; padding: 2rem; max-width: 500px; text-align: center;">
        <h2 style="color: #e53e3e;"><i class="fas fa-exclamation-triangle"></i> EMERGENCY ALERT ACTIVE</h2>
        <p style="margin: 1rem 0;">Your emergency contacts are being alerted with your crisis log.</p>
        <button onclick="closeEmergencyModal()" class="btn" style="background: #4a5568;">Close</button>
    </div>
</div>

<script src="../assets/js/emergency.js"></script>
<script src="../assets/js/main.js"></script>
<?php include '../includes/footer.php'; ?>
