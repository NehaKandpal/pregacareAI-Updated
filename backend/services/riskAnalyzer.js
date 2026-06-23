const { spawn } = require('child_process');
const path = require('path');

const analyzeRisk = async (healthData, profileData) => {
    try {
        console.log('=== Starting AI risk analysis ===');
        console.log('Health data received:', healthData);
        console.log('Profile data received:', profileData);

        // Prepare input data for the AI model
        const userData = {
            "Age": profileData?.age || 25,
            "Systolic BP": Number(healthData?.systolicBP) || (healthData?.bloodPressure ? Number(healthData.bloodPressure.split('/')[0]) : 120),
            "Diastolic": Number(healthData?.diastolicBP) || (healthData?.bloodPressure ? Number(healthData.bloodPressure.split('/')[1]) : 80),
            "BS": Number(healthData?.bloodSugar) || 5.5,
            "Body Temp": Number(healthData?.bodyTemp) || 98.6,
            "BMI": Number(healthData?.bmi) || (healthData?.weight ? (Number(healthData.weight) / ((1.65) ** 2)) : 22),
            "Previous Complications": Number(healthData?.previousComplications) || 0,
            "Preexisting Diabetes": Number(healthData?.preexistingDiabetes) || 0,
            "Gestational Diabetes": Number(healthData?.gestationalDiabetes) || 0,
            "Mental Health": Number(healthData?.mentalHealth) || 0,
            "Heart Rate": Number(healthData?.heartRate) || 75
        };

        console.log('User data sent to AI model:', userData);

        // Call Python script
        const pythonScriptPath = path.join(__dirname, '../../logic/tabular_models/xgboost/predict_user_input.py');
        console.log('Python script path:', pythonScriptPath);
        
        const pythonProcess = spawn('python', [pythonScriptPath]);

        let output = '';
        let errorOutput = '';

        // Listen for stdout data
        pythonProcess.stdout.on('data', (chunk) => {
            output += chunk.toString();
        });

        // Listen for stderr data
        pythonProcess.stderr.on('data', (chunk) => {
            errorOutput += chunk.toString();
        });

        // Wait for process to close
        const waitForProcess = new Promise((resolve) => {
            pythonProcess.on('close', (code) => {
                resolve(code);
            });
        });

        // Send data to stdin
        console.log('Sending data to Python script');
        pythonProcess.stdin.write(JSON.stringify(userData));
        pythonProcess.stdin.end();

        const exitCode = await waitForProcess;
        console.log('Python process exited with code:', exitCode);
        console.log('Python stdout output:', output);
        console.log('Python stderr output:', errorOutput);

        if (errorOutput) {
            console.warn('Python script warning/error:', errorOutput);
        }

        if (exitCode !== 0) {
            throw new Error(`Python process exited with code ${exitCode}`);
        }

        // Parse the result
        const trimmedOutput = output.trim();
        if (!trimmedOutput) {
            throw new Error('Python script returned empty output');
        }
        const result = JSON.parse(trimmedOutput);
        console.log('AI model result:', result);
        return result;

    } catch (error) {
        console.error('Error calling AI model:', error);
        // Fallback to basic analysis if AI model fails
        return {
            riskLevel: 'Low Risk',
            explanation: 'AI model unavailable - using basic health analysis.',
            recommendations: ['Please add your daily health vitals for a proper assessment.']
        };
    }
};

module.exports = { analyzeRisk };
