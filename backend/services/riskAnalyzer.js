// Placeholder AI Risk Evaluation Service
// In the future, this can be replaced by a call to a real ML inference API

const analyzeRisk = (healthData, profileData) => {
    let score = 0;
    const recommendations = [];
    let explanation = '';

    if (!healthData) {
        return {
            riskLevel: 'Low Risk',
            explanation: 'No recent health data to analyze.',
            recommendations: ['Please add your daily health vitals for a proper assessment.']
        };
    }

    // Basic logic
    // Blood pressure
    if (healthData.bloodPressure) {
        const [sys, dia] = healthData.bloodPressure.split('/').map(Number);
        if (sys >= 140 || dia >= 90) {
            score += 2;
            recommendations.push('High blood pressure detected. Reduce salt intake and rest.');
        } else if (sys < 90 || dia < 60) {
            score += 1;
            recommendations.push('Low blood pressure detected. Stay hydrated.');
        }
    }

    // Blood sugar
    if (healthData.bloodSugar) {
        if (healthData.bloodSugar > 140) {
            score += 2;
            recommendations.push('Elevated blood sugar. Monitor your diet and consult your doctor.');
        } else if (healthData.bloodSugar < 70) {
            score += 1;
            recommendations.push('Low blood sugar. Ensure you are eating regular meals.');
        }
    }

    // Symptoms
    if (healthData.symptoms && healthData.symptoms.length > 0) {
        const severeSymptoms = ['Bleeding', 'Severe Abdominal Pain', 'Blurry Vision', 'Severe Headaches'];
        const matches = healthData.symptoms.filter(sym => severeSymptoms.includes(sym));
        if (matches.length > 0) {
            score += 3;
            recommendations.push('Severe symptoms reported: ' + matches.join(', ') + '. Please seek immediate medical attention.');
        } else if (healthData.symptoms.length > 2) {
            score += 1;
            recommendations.push('Multiple mild symptoms reported. Keep monitoring.');
        }
    }

    // Fetal Movement
    if (healthData.fetalMovement === 'Decreased' || healthData.fetalMovement === 'None') {
        score += 2;
        recommendations.push('Decreased or no fetal movement reported. Contact your healthcare provider.');
    }

    // Determine Risk Level
    let riskLevel = 'Low Risk';
    if (score >= 3) {
        riskLevel = 'High Risk';
        explanation = 'Analysis indicates multiple concerning parameters or severe symptoms.';
        if (!recommendations.includes('Please seek immediate medical attention.')) {
            recommendations.push('Urgent medical consultation is advised based on your recent vitals.');
        }
    } else if (score >= 1) {
        riskLevel = 'Medium Risk';
        explanation = 'Analysis indicates some parameters are outside normal ranges.';
        recommendations.push('Caution: Continue to monitor your symptoms closely.');
    } else {
        explanation = 'All vitals and symptoms appear normal.';
        recommendations.push('Maintain a healthy diet, stay hydrated, and take your prenatal vitamins.');
    }

    return { riskLevel, explanation, recommendations };
};

module.exports = { analyzeRisk };
