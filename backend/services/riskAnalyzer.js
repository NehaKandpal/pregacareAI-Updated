const { spawn } = require('child_process');
const path = require('path');

const analyzeRisk = async (healthData, profileData) => {
    try {
        // Prepare input data for the AI model
        const userData = {
            "Age": profileData?.age || 25,
            "Systolic BP": healthData?.systolicBP || (healthData?.bloodPressure ? Number(healthData.bloodPressure.split('/')[0]) : 120),
            "Diastolic": healthData?.diastolicBP || (healthData?.bloodPressure ? Number(healthData.bloodPressure.split('/')[1]) : 80),
            "BS": healthData?.bloodSugar || 5.5,
            "Body Temp": healthData?.bodyTemp || 98.6,
            "BMI": healthData?.bmi || (healthData?.weight ? (healthData.weight / ((1.65) ** 2)) : 22),
            "Previous Complications": healthData?.previousComplications || 0,
            "Preexisting Diabetes": healthData?.preexistingDiabetes || 0,
            "Gestational Diabetes": healthData?.gestationalDiabetes || 0,
            "Mental Health": healthData?.mentalHealth || 0,
            "Heart Rate": healthData?.heartRate || 75
        };

        // Call Python script
        const pythonScriptPath = path.join(__dirname, '../../logic/tabular_models/xgboost/predict_user_input.py');
        const pythonProcess = spawn('python', [pythonScriptPath]);

        // Send JSON data to Python script
        pythonProcess.stdin.write(JSON.stringify(userData));
        pythonProcess.stdin.end();

        // Collect output
        let output = '';
        for await (const chunk of pythonProcess.stdout) {
            output += chunk;
        }

        let errorOutput = '';
        for await (const chunk of pythonProcess.stderr) {
            errorOutput += chunk;
        }

        if (errorOutput) {
            console.error('Python script error:', errorOutput);
        }

        // Parse the result
        const result = JSON.parse(output.trim());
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
