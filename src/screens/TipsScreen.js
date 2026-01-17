import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Dimensions,
    TouchableOpacity,
    Modal,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import { colors, shadows } from '../theme/colors';
import { getTipsByAge, getAllTips, getAgeRangeLabel, categoryInfo } from '../data/tips';
import { getAgeInMonths } from '../data/vaccines';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

const TipsScreen = () => {
    const { childData } = useAppContext();
    const [selectedTip, setSelectedTip] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState(null);

    // Calculate age and get relevant tips
    const ageInMonths = childData?.birthDate ? getAgeInMonths(childData.birthDate) : null;
    const tips = ageInMonths !== null ? getTipsByAge(ageInMonths) : getAllTips();
    const ageRangeLabel = ageInMonths !== null ? getAgeRangeLabel(ageInMonths) : null;

    // Filter by category if selected
    const filteredTips = selectedCategory
        ? tips.filter(t => t.category === selectedCategory)
        : tips;

    // Get unique categories from current tips
    const categories = [...new Set(tips.map(t => t.category))];

    const renderTipCard = ({ item }) => (
        <TouchableOpacity
            style={[styles.tipCard, shadows.small]}
            onPress={() => setSelectedTip(item)}
            activeOpacity={0.7}
        >
            <View style={[styles.tipIconContainer, { backgroundColor: `${item.color}20` }]}>
                <MaterialCommunityIcons
                    name={item.icon}
                    size={28}
                    color={item.color}
                />
            </View>
            <View style={styles.tipContent}>
                <View style={styles.tipHeader}>
                    <Text style={styles.tipCategory}>
                        {categoryInfo[item.category]?.label || item.category}
                    </Text>
                </View>
                <Text style={styles.tipTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.tipDescription} numberOfLines={2}>{item.description}</Text>
                <View style={styles.tipFooter}>
                    <Text style={styles.tipMore}>Ver más</Text>
                    <MaterialCommunityIcons name="chevron-right" size={16} color={colors.primary} />
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderCategoryFilter = () => (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesContainer}
            contentContainerStyle={styles.categoriesContent}
        >
            <TouchableOpacity
                style={[
                    styles.categoryChip,
                    !selectedCategory && styles.categoryChipActive
                ]}
                onPress={() => setSelectedCategory(null)}
            >
                <Text style={[
                    styles.categoryChipText,
                    !selectedCategory && styles.categoryChipTextActive
                ]}>Todos</Text>
            </TouchableOpacity>
            {categories.map(cat => (
                <TouchableOpacity
                    key={cat}
                    style={[
                        styles.categoryChip,
                        selectedCategory === cat && styles.categoryChipActive
                    ]}
                    onPress={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                >
                    <MaterialCommunityIcons
                        name={categoryInfo[cat]?.icon || 'tag'}
                        size={14}
                        color={selectedCategory === cat ? colors.white : categoryInfo[cat]?.color}
                    />
                    <Text style={[
                        styles.categoryChipText,
                        selectedCategory === cat && styles.categoryChipTextActive
                    ]}>{categoryInfo[cat]?.label || cat}</Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
    );

    const renderHeader = () => (
        <View style={styles.header}>
            <View style={styles.titleRow}>
                <MaterialCommunityIcons name="lightbulb-on" size={28} color={colors.warning} />
                <Text style={styles.title}>Consejos de Salud</Text>
            </View>
            <Text style={styles.subtitle}>
                {childData?.name
                    ? `Recomendaciones para ${childData.name}`
                    : 'Guía de cuidados según la edad'}
            </Text>

            {/* Age Badge */}
            {ageRangeLabel && (
                <View style={[styles.ageBadge, shadows.small]}>
                    <MaterialCommunityIcons name="baby-face-outline" size={20} color={colors.primary} />
                    <Text style={styles.ageBadgeText}>
                        Consejos para: <Text style={styles.ageBadgeHighlight}>{ageRangeLabel}</Text>
                    </Text>
                </View>
            )}

            {/* No child registered message */}
            {!childData && (
                <View style={[styles.noChildCard, shadows.small]}>
                    <MaterialCommunityIcons name="information" size={24} color={colors.primary} />
                    <View style={styles.noChildContent}>
                        <Text style={styles.noChildTitle}>Registra al niño</Text>
                        <Text style={styles.noChildText}>
                            Verás consejos personalizados según su edad
                        </Text>
                    </View>
                </View>
            )}

            {/* Category filters */}
            {renderCategoryFilter()}

            <Text style={styles.sectionTitle}>
                {filteredTips.length} Consejo{filteredTips.length !== 1 ? 's' : ''} disponible{filteredTips.length !== 1 ? 's' : ''}
            </Text>
        </View>
    );

    // Detail Modal
    const renderModal = () => (
        <Modal
            visible={selectedTip !== null}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setSelectedTip(null)}
        >
            <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, shadows.large]}>
                    {selectedTip && (
                        <>
                            <View style={styles.modalHeader}>
                                <View style={[styles.modalIcon, { backgroundColor: `${selectedTip.color}20` }]}>
                                    <MaterialCommunityIcons
                                        name={selectedTip.icon}
                                        size={32}
                                        color={selectedTip.color}
                                    />
                                </View>
                                <TouchableOpacity
                                    style={styles.closeButton}
                                    onPress={() => setSelectedTip(null)}
                                >
                                    <MaterialCommunityIcons name="close" size={24} color={colors.textLight} />
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.modalCategory}>
                                {categoryInfo[selectedTip.category]?.label}
                            </Text>
                            <Text style={styles.modalTitle}>{selectedTip.title}</Text>
                            <Text style={styles.modalDescription}>{selectedTip.description}</Text>

                            <View style={styles.divider} />

                            <Text style={styles.tipsHeader}>
                                <MaterialCommunityIcons name="check-circle" size={18} color={colors.success} />
                                {' '}Recomendaciones:
                            </Text>

                            <ScrollView style={styles.tipsList} showsVerticalScrollIndicator={false}>
                                {selectedTip.tips.map((tip, index) => (
                                    <View key={index} style={styles.tipItem}>
                                        <View style={[styles.tipBullet, { backgroundColor: selectedTip.color }]} />
                                        <Text style={styles.tipItemText}>{tip}</Text>
                                    </View>
                                ))}
                            </ScrollView>

                            <TouchableOpacity
                                style={[styles.modalButton, { backgroundColor: selectedTip.color }]}
                                onPress={() => setSelectedTip(null)}
                            >
                                <Text style={styles.modalButtonText}>Entendido</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>
        </Modal>
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <FlatList
                data={filteredTips}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={renderHeader}
                renderItem={renderTipCard}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons
                            name="lightbulb-off-outline"
                            size={60}
                            color={colors.textMuted}
                        />
                        <Text style={styles.emptyTitle}>Sin consejos</Text>
                        <Text style={styles.emptyText}>
                            No hay consejos para esta categoría
                        </Text>
                    </View>
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
            {renderModal()}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    listContent: {
        paddingBottom: 20,
        paddingHorizontal: isSmallScreen ? 16 : 20,
    },
    header: {
        paddingTop: 20,
        paddingBottom: 10,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 4,
    },
    title: {
        fontSize: isSmallScreen ? 24 : 28,
        fontWeight: '700',
        color: colors.text,
    },
    subtitle: {
        fontSize: isSmallScreen ? 14 : 15,
        color: colors.textLight,
        marginBottom: 16,
    },
    ageBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E3F2FD',
        borderRadius: 12,
        padding: 12,
        gap: 10,
        marginBottom: 16,
    },
    ageBadgeText: {
        fontSize: 14,
        color: colors.text,
    },
    ageBadgeHighlight: {
        fontWeight: '700',
        color: colors.primary,
    },
    noChildCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderRadius: 14,
        padding: 14,
        gap: 12,
        marginBottom: 16,
    },
    noChildContent: {
        flex: 1,
    },
    noChildTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 2,
    },
    noChildText: {
        fontSize: 12,
        color: colors.textLight,
    },
    categoriesContainer: {
        marginBottom: 16,
    },
    categoriesContent: {
        gap: 8,
        paddingVertical: 4,
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
        marginRight: 8,
    },
    categoryChipActive: {
        backgroundColor: colors.primary,
    },
    categoryChipText: {
        fontSize: 13,
        color: colors.text,
        fontWeight: '500',
    },
    categoryChipTextActive: {
        color: colors.white,
    },
    sectionTitle: {
        fontSize: isSmallScreen ? 14 : 15,
        fontWeight: '600',
        color: colors.textLight,
        marginBottom: 12,
    },
    tipCard: {
        flexDirection: 'row',
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 14,
        marginBottom: 12,
        gap: 14,
    },
    tipIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tipContent: {
        flex: 1,
    },
    tipHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    tipCategory: {
        fontSize: 11,
        color: colors.textMuted,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    tipTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 4,
    },
    tipDescription: {
        fontSize: 13,
        color: colors.textLight,
        lineHeight: 18,
        marginBottom: 8,
    },
    tipFooter: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    tipMore: {
        fontSize: 13,
        color: colors.primary,
        fontWeight: '600',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
        paddingHorizontal: 30,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.textLight,
        marginTop: 16,
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: colors.textMuted,
        textAlign: 'center',
    },
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        maxHeight: '85%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    modalIcon: {
        width: 64,
        height: 64,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    closeButton: {
        padding: 8,
    },
    modalCategory: {
        fontSize: 12,
        color: colors.textMuted,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 12,
    },
    modalDescription: {
        fontSize: 15,
        color: colors.text,
        lineHeight: 22,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginVertical: 20,
    },
    tipsHeader: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 16,
    },
    tipsList: {
        maxHeight: 200,
    },
    tipItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 12,
        gap: 12,
    },
    tipBullet: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginTop: 6,
    },
    tipItemText: {
        flex: 1,
        fontSize: 14,
        color: colors.text,
        lineHeight: 20,
    },
    modalButton: {
        marginTop: 20,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default TipsScreen;
