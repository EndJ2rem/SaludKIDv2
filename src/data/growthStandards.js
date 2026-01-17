// Growth ranges (simplified WHO standards approximation)
// Format: { ageInMonths: value }
export const GROWTH_STANDARDS = {
    weight: {
        min: { 0: 2.5, 3: 5.0, 6: 6.4, 9: 7.1, 12: 7.7, 18: 8.8, 24: 9.7, 36: 11.3, 48: 12.7, 60: 14.1 },
        max: { 0: 4.4, 3: 8.0, 6: 9.7, 9: 11.0, 12: 12.0, 18: 13.7, 24: 15.3, 36: 18.3, 48: 21.2, 60: 24.2 },
        avg: { 0: 3.3, 3: 6.4, 6: 7.9, 9: 8.9, 12: 9.6, 18: 10.9, 24: 12.2, 36: 14.3, 48: 16.3, 60: 18.3 }
    },
    height: {
        min: { 0: 46, 3: 57, 6: 63, 9: 67, 12: 71, 18: 76, 24: 81, 36: 88, 48: 94, 60: 100 },
        max: { 0: 53, 3: 65, 6: 71, 9: 76, 12: 80, 18: 86, 24: 93, 36: 103, 48: 111, 60: 119 },
        avg: { 0: 49, 3: 61, 6: 67, 9: 71, 12: 75, 18: 81, 24: 87, 36: 96, 48: 103, 60: 110 }
    }
};

// Helper to get interpolated standard value for a specific age
export const getStandardValue = (type, metric, ageMonths) => {
    const standards = GROWTH_STANDARDS[type][metric];
    const ages = Object.keys(standards).map(Number).sort((a, b) => a - b);

    if (ageMonths <= ages[0]) return standards[ages[0]];
    if (ageMonths >= ages[ages.length - 1]) return standards[ages[ages.length - 1]];

    // Find range
    let lowerAge = ages[0];
    let upperAge = ages[ages.length - 1];

    for (let i = 0; i < ages.length - 1; i++) {
        if (ageMonths >= ages[i] && ageMonths <= ages[i + 1]) {
            lowerAge = ages[i];
            upperAge = ages[i + 1];
            break;
        }
    }

    // Linear interpolation
    const lowerVal = standards[lowerAge];
    const upperVal = standards[upperAge];
    const ratio = (ageMonths - lowerAge) / (upperAge - lowerAge);

    return lowerVal + (upperVal - lowerVal) * ratio;
};

// Calculate age in months from birthdate to record date
export const calculateAgeAtDate = (birthDate, recordDate) => {
    const birth = new Date(birthDate);
    const record = new Date(recordDate);
    return Math.max(0, (record.getFullYear() - birth.getFullYear()) * 12 + (record.getMonth() - birth.getMonth()) + (record.getDate() - birth.getDate()) / 30);
};
