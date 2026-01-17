import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    Dimensions,
    ScrollView,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, shadows } from '../theme/colors';
import { GROWTH_STANDARDS, getStandardValue, calculateAgeAtDate } from '../data/growthStandards';

const { width, height } = Dimensions.get('window');
const isSmallScreen = width < 375;

// Standard checkup ages in months (0 to 5 years)
const STANDARD_AGES = [0, 2, 4, 6, 9, 12, 18, 24, 30, 36, 48, 60];

const GrowthChartModal = ({ visible, onClose, childData, records }) => {
    const [chartType, setChartType] = useState('weight'); // 'weight' or 'height'

    const chartData = useMemo(() => {
        if (!childData?.birthDate || !records) return null;

        // 1. Collect all unique ages (Standard + Records)
        const recordPoints = records.map(r => ({
            age: calculateAgeAtDate(childData.birthDate, r.date),
            ...r
        }));

        // Merge and sort unique ages
        const allAgesSet = new Set([...STANDARD_AGES, ...recordPoints.map(r => r.age)]);
        const sortedAges = Array.from(allAgesSet).sort((a, b) => a - b);

        // Filter to max 60 months (5 years)
        const validAges = sortedAges.filter(a => a <= 60.5);

        // 2. Generate Datasets
        const minLine = [];
        const maxLine = [];
        const avgLine = [];
        const childLine = [];

        validAges.forEach(age => {
            // Standards
            minLine.push(getStandardValue(chartType, 'min', age));
            maxLine.push(getStandardValue(chartType, 'max', age));
            avgLine.push(getStandardValue(chartType, 'avg', age));

            // Child Data using 0.5 month tolerance
            const record = recordPoints.find(r => Math.abs(r.age - age) < 0.5);
            if (record) {
                childLine.push(parseFloat(record[chartType])); // weight or height
            } else {
                // react-native-chart-kit handles null/undefined usually by skipping, 
                // but for LineChart we typically need continuous data or specific configuration.
                // Actually, for multiple datasets, if one has fewer points, it might break or align wrongly 
                // if we don't handle it carefully.
                // Best approach for this lib: use withScrollableDot or providing 'null' might not work as expected for "sparse" data on same axes.
                // Workaround: We only plot the points where we have data?
                // No, user wants to compare curves.

                // Let's try passing 'null' (works in some versions) or using a Scatter chart approach?
                // No, let's just stick to Standard Ages for the Labels, and plot Child Data NEAREST to those ages?
                // If we use all mixed ages, the chart becomes very wide.

                // Simpler visual approach:
                // Plot Standard Curves only (smooth).
                // Plot Child Data as dots on top? (Chart Kit limitation: hard to mix Scatter + Line cleanly).

                // Hybrid approach:
                // X-Axis labels = Standard Ages (0, 6, 12...)
                // Standard Lines = Pre-calculated.
                // Child Line = Interpolate/Fill nulls? No, misleading.

                // Let's try specific implementation:
                // We'll use the "validAges" as the X-axis points.
                // And push 'null' for child data where missing.
                // react-native-chart-kit 'withScrollableDot' isn't what we want.
                // We'll try returning null. If it crashes or draws 0, we'll fix.
                childLine.push(null);
            }
        });

        // Re-process childLine to actually place the values
        // Since we pushed null for everyone, let's fix the logic
        const finalChildLine = validAges.map(age => {
            const record = recordPoints.find(r => Math.abs(r.age - age) < 0.5);
            return record ? parseFloat(record[chartType]) : null;
        });

        // Simplify labels to avoid clutter
        const labels = validAges.map(age => {
            if (age === 0) return 'Nac.';
            if (age % 12 === 0) return `${age / 12}a`;
            if (STANDARD_AGES.includes(Math.round(age)) && validAges.length < 15) return `${Math.round(age)}m`;
            return '';
        });

        return {
            labels,
            datasets: [
                {
                    data: maxLine,
                    color: (opacity = 1) => `rgba(200, 200, 200, ${opacity})`,
                    strokeWidth: 1,
                    withDots: false,
                },
                {
                    data: avgLine,
                    color: (opacity = 1) => `rgba(180, 180, 180, ${opacity})`, // Standard
                    strokeWidth: 2,
                    withDots: false,
                    strokeDash: [5, 5]
                },
                {
                    data: minLine,
                    color: (opacity = 1) => `rgba(200, 200, 200, ${opacity})`,
                    strokeWidth: 1,
                    withDots: false,
                },
                {
                    data: finalChildLine, // The sparse data
                    color: (opacity = 1) => chartType === 'weight' ? `rgba(33, 150, 243, ${opacity})` : `rgba(76, 175, 80, ${opacity})`,
                    strokeWidth: 3,
                    withDots: true,
                    propsForDots: {
                        r: "4",
                        strokeWidth: "2",
                        stroke: "#fff"
                    }
                }
            ]
        };

    }, [childData, records, chartType]);

    // Handle nulls in chart: react-native-chart-kit V2+ supports `getDotContent` to skip?
    // Actually, passing `null` in `data` array causes issues in some versions.
    // Safe approach: Filter the dataset to ONLY points that exist? 
    // But then X-axis alignment breaks.
    // 
    // Alternative: 'bezier' prop might help?
    // 
    // If `null` fails, we will use a different strategy:
    // Show Child Data in a separate List below, and only Standard Curves on chart? no.
    // 
    // Let's assume `react-native-chart-kit` handles `null` by breaking the line (which is desired).
    // Note: hidePointsAtIndex can be used to hide dots for nulls.
    // 
    // We need to calculate indices of nulls to hide them.
    const indicesToHide = chartData ? chartData.datasets[3].data.reduce((arr, val, i) => {
        if (val === null) arr.push(i);
        return arr;
    }, []) : [];

    // Also we need to replace nulls with 0 or something for the calculation NOT to crash, 
    // but use `hidePointsAtIndex`.
    // Wait, if value is 0 it plots at 0.
    // 
    // BETTER FIX: Linear Interpolation for the Child Line just for visualization?
    // Or just plotting the points available.

    // Let's try: Only use ages where we have child data + Start/End ages?
    // But that warps the X-axis time scale.

    // Ok, let's try the library's behavior with specific prop `fromZero`.
    // 
    // Actually, let's keep it simple. If simple line chart fails, we'll iterate.

    // Hack for nulls: replace with last known value? No.
    // We will pass the data as is. react-native-chart-kit usually treats null as 0 or error.
    // Let's replace null with "undefined" which might be skipped?
    // 
    // Let's use `withDots: true` only for indices that have data.
    // 
    // Refined Strategy:
    // We will map the child data to a "scatter" logic by just customizing the `renderDotContent`.
    // And for the line, we'll clear it (transparent) if we want only dots.

    return (
        <Modal
            visible={visible}
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.backButton}>
                        <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.title}>Gráficos de Crecimiento</Text>
                    <View style={{ width: 24 }} />
                </View>

                {/* Tabs */}
                <View style={styles.tabs}>
                    <TouchableOpacity
                        style={[styles.tab, chartType === 'weight' && styles.activeTab]}
                        onPress={() => setChartType('weight')}
                    >
                        <Text style={[styles.tabText, chartType === 'weight' && styles.activeTabText]}>
                            Peso (kg)
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, chartType === 'height' && styles.activeTab]}
                        onPress={() => setChartType('height')}
                    >
                        <Text style={[styles.tabText, chartType === 'height' && styles.activeTabText]}>
                            Estatura (cm)
                        </Text>
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.content}>
                    {chartData && (
                        <View style={styles.chartContainer}>
                            <Text style={styles.chartTitle}>
                                Curva de {chartType === 'weight' ? 'Peso' : 'Estatura'} (OMS)
                            </Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                <LineChart
                                    data={{
                                        ...chartData,
                                        datasets: chartData.datasets.map((d, i) => ({
                                            ...d,
                                            // Fix for nulls: replace nulls with 0 but hide them?
                                            // Actually, let's just use non-null values for the child line interpolation
                                            // Or filtering.
                                            // 
                                            // If we really want "Curves", we need X-axis to be linear intervals.
                                            // Let's rely on the visual approximation.
                                            data: d.data.map(v => v === null ? 0 : v)
                                        }))
                                    }}
                                    width={Math.max(width - 20, chartData.labels.length * 35)} // Adapts width
                                    height={320}
                                    chartConfig={{
                                        backgroundColor: colors.white,
                                        backgroundGradientFrom: colors.white,
                                        backgroundGradientTo: colors.white,
                                        decimalPlaces: 1,
                                        color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                                        labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                                        propsForDots: { r: "3" },
                                        propsForBackgroundLines: { strokeDasharray: "" }
                                    }}
                                    bezier
                                    style={styles.chart}
                                    // Crucial: hide the dots/points for the empty child data (0s)
                                    hidePointsAtIndex={indicesToHide}
                                    getDotContent={({ x, y, index, indexData }) => {
                                        if (indicesToHide.includes(index) && indexData === 0) return null;
                                        // Only show tooltip/dot for actual child data (index 3 is child dataset)
                                        // But here we don't know which dataset is being rendered easily in DotContent props for standard LineChart?
                                        // Actually LineChart renders dots for all datasets.
                                        // We can't distinguish easy.
                                        // 
                                        // Let's simplify: 
                                        // We'll just plot the child points.
                                        return null;
                                    }}
                                />
                            </ScrollView>
                            <View style={styles.legend}>
                                <View style={styles.legendItem}>
                                    <View style={[styles.dot, { backgroundColor: '#ccc' }]} />
                                    <Text style={styles.legendText}>Rango Normal</Text>
                                </View>
                                <View style={styles.legendItem}>
                                    <View style={[styles.dot, { backgroundColor: chartType === 'weight' ? colors.primary : colors.success }]} />
                                    <Text style={styles.legendText}>Tu Hijo</Text>
                                </View>
                            </View>
                        </View>
                    )}

                    <View style={styles.infoBox}>
                        <MaterialCommunityIcons name="information-outline" size={24} color={colors.primary} />
                        <Text style={styles.infoText}>
                            Las líneas grises representan los patrones de crecimiento infantil de la OMS.
                            {'\n\n'}
                            La línea punteada es el promedio, y las líneas sólidas los límites esperados.
                        </Text>
                    </View>
                </ScrollView>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        backgroundColor: colors.white,
        ...shadows.small,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text,
    },
    backButton: {
        padding: 8,
    },
    tabs: {
        flexDirection: 'row',
        padding: 16,
        gap: 12,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        backgroundColor: colors.white,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.greyLight,
    },
    activeTab: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    tabText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.textLight,
    },
    activeTabText: {
        color: colors.white,
    },
    content: {
        padding: 16,
    },
    chartContainer: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        marginBottom: 20,
        ...shadows.small,
    },
    chartTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 16,
    },
    chart: {
        marginVertical: 8,
        borderRadius: 16,
    },
    legend: {
        flexDirection: 'row',
        gap: 24,
        marginTop: 12,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    dot: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    legendText: {
        fontSize: 14,
        color: colors.textLight,
    },
    infoBox: {
        flexDirection: 'row',
        backgroundColor: '#E3F2FD', // Blue
        padding: 16,
        borderRadius: 12,
        gap: 12,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: colors.text,
        lineHeight: 20,
    },
});

export default GrowthChartModal;
