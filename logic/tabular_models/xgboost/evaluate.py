
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix
)

# ============================================
# EVALUATION FUNCTION
# ============================================

def evaluate_model(y_test, y_pred):

    print("\n===================================")
    print("MODEL EVALUATION")
    print("===================================")

    # ============================================
    # METRICS
    # ============================================

    accuracy = accuracy_score(y_test, y_pred)

    precision = precision_score(
        y_test,
        y_pred,
        average='weighted',
        zero_division=0
    )

    recall = recall_score(
        y_test,
        y_pred,
        average='weighted',
        zero_division=0
    )

    f1 = f1_score(
        y_test,
        y_pred,
        average='weighted',
        zero_division=0
    )

    # ============================================
    # DISPLAY RESULTS
    # ============================================

    print(f"\nAccuracy : {accuracy * 100:.2f}%")

    print(f"Precision: {precision * 100:.2f}%")

    print(f"Recall   : {recall * 100:.2f}%")

    print(f"F1 Score : {f1 * 100:.2f}%")

    # ============================================
    # CLASSIFICATION REPORT
    # ============================================

    print("\nClassification Report:\n")

    print(classification_report(y_test, y_pred, zero_division=0))

    # ============================================
    # CONFUSION MATRIX
    # ============================================

    print("\nConfusion Matrix:\n")

    print(confusion_matrix(y_test, y_pred))
