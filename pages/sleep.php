<?php
$page_title = "Sleep Tracker - Pure Path";
include '../includes/header.php';

if (!isset($_SESSION['email'])) {
    header('Location: ../login.php');
    exit();
}
?>

<main class="container">
    <section class="hero">
        <h1><i class="fas fa-bed"></i> Sleep Quality Monitor</h1>
        <p>Log sleep metrics and listen to relaxing sounds</p>
    </section>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin: 2rem 0;">
        <div style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem;">
            <h3><i class="fas fa-moon"></i> Log Sleep Session</h3>
            <div style="margin-top: 1rem;">
                <div class="form-group">
                    <label for="bedtime">Bedtime</label>
                    <input type="time" id="bedtime" required style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e0; border-radius: 8px;">
                </div>
                <div class="form-group" style="margin-top: 1rem;">
                    <label for="waketime">Wake Up Time</label>
                    <input type="time" id="waketime" required style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e0; border-radius: 8px;">
                </div>
                <div class="form-group" style="margin-top: 1rem;">
                    <label for="quality">Sleep Quality (1-10): <span id="qualityValue">5</span></label>
                    <input type="range" id="quality" min="1" max="10" value="5" oninput="updateQuality(this.value)" style="width: 100%;">
                </div>
                <button onclick="logSleep()" class="btn" style="width: 100%; margin-top: 1rem;">
                    <i class="fas fa-save"></i> Save Sleep Log
                </button>
            </div>
            
            <div style="margin-top: 2rem; text-align: center; background: rgba(159, 122, 234, 0.1); padding: 1rem; border-radius: 10px;">
                <h4>Sleep History</h4>
                <p id="avgSleep">No logs yet</p>
            </div>
        </div>

        <div style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem; text-align: center;">
            <h3><i class="fas fa-music"></i> Relaxing Ambient Sound Generator</h3>
            <div style="display: flex; flex-wrap: wrap; gap: 1rem; justify-content: center; margin-top: 1.5rem;">
                <button onclick="playSound('rain')" class="btn btn-secondary"><i class="fas fa-cloud-rain"></i> Rain</button>
                <button onclick="playSound('ocean')" class="btn btn-secondary"><i class="fas fa-water"></i> Ocean</button>
                <button onclick="playSound('forest')" class="btn btn-secondary"><i class="fas fa-tree"></i> Forest</button>
                <button onclick="playSound('white')" class="btn btn-secondary"><i class="fas fa-wind"></i> White Noise</button>
                <button onclick="stopSound()" class="btn" style="background: #e53e3e;"><i class="fas fa-stop"></i> Stop Sound</button>
            </div>

            <div style="margin-top: 3rem;">
                <h3>4-7-8 Relaxation Technique</h3>
                <div id="breathingCircle" style="width: 120px; height: 120px; border-radius: 50%; background: #9f7aea; color: white; display: flex; align-items: center; justify-content: center; margin: 1.5rem auto; cursor: pointer; transition: transform 0.5s ease;" onclick="startBreathing()">
                    Start
                </div>
                <p id="breathingText">Click to begin 4-7-8 breathing exercise</p>
            </div>
        </div>
    </div>
</main>

<script src="../assets/js/sleep.js"></script>
<script src="../assets/js/main.js"></script>
<?php include '../includes/footer.php'; ?>
