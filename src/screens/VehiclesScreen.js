// src/screens/VehiclesScreen.js
// Manage vehicle profiles and update tire tread depth

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../context/AppContext';
import { colors, spacing, radius } from '../utils/theme';
import { VEHICLE_TYPES, getTreadStatus } from '../utils/riskEngine';
import { formatTreadDate } from '../utils/storage';
import TreadBar from '../components/TreadBar';

// --- Add/Edit Vehicle Modal ---
function VehicleModal({ visible, vehicle, onSave, onClose }) {
  const isEdit = !!vehicle;
  const [name, setName] = useState(vehicle?.name ?? '');
  const [vehicleType, setVehicleType] = useState(vehicle?.vehicleType ?? 'sedan');
  const [tread, setTread] = useState(String(vehicle?.treadDepthMm ?? 4));

  function handleSave() {
    const treadNum = parseFloat(tread);
    if (!name.trim()) return Alert.alert('Required', 'Please enter a vehicle name.');
    if (isNaN(treadNum) || treadNum < 1 || treadNum > 12) {
      return Alert.alert('Invalid tread depth', 'Enter a value between 1 and 12 mm.');
    }
    onSave({ name: name.trim(), vehicleType, treadDepthMm: treadNum });
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.bg1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{isEdit ? 'Edit Vehicle' : 'Add Vehicle'}</Text>
            <TouchableOpacity onPress={handleSave}>
              <Text style={styles.modalSave}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody} contentContainerStyle={{ gap: spacing.xl }}>
            {/* Name */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Vehicle name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. My Honda Civic"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            {/* Type */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Vehicle type</Text>
              <View style={styles.typeGrid}>
                {VEHICLE_TYPES.map(t => (
                  <TouchableOpacity
                    key={t.key}
                    style={[styles.typeChip, vehicleType === t.key && styles.typeChipActive]}
                    onPress={() => setVehicleType(t.key)}
                  >
                    <Text style={[styles.typeChipText, vehicleType === t.key && styles.typeChipTextActive]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Tread depth */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tire tread depth (mm)</Text>
              <Text style={styles.sectionHint}>
                Measure with a tread depth gauge or coin. New tires ≈ 8mm. Legal minimum is 1.6mm.
              </Text>
              <TextInput
                style={styles.input}
                value={tread}
                onChangeText={setTread}
                placeholder="e.g. 4.5"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
              />
              {!isNaN(parseFloat(tread)) && (
                <View style={{ marginTop: 12 }}>
                  <TreadBar depthMm={parseFloat(tread)} />
                </View>
              )}
            </View>

            {/* Tread guide */}
            <View style={[styles.card, { gap: 10 }]}>
              <Text style={styles.guideTitle}>Tread depth guide</Text>
              {[
                ['6–8 mm', 'New / Excellent — full wet grip'],
                ['4–6 mm', 'Good — safe for all conditions'],
                ['2.5–4 mm', 'Monitor — reduced wet grip'],
                ['1.6–2.5 mm', 'Replace soon — legal minimum'],
                ['< 1.6 mm', 'Dangerous — replace immediately'],
              ].map(([depth, desc]) => (
                <View key={depth} style={styles.guideRow}>
                  <Text style={styles.guideDepth}>{depth}</Text>
                  <Text style={styles.guideDesc}>{desc}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// --- Main Screen ---
export default function VehiclesScreen() {
  const { vehicles, activeVehicleId, addVehicle, updateVehicle, deleteVehicle, setActiveVehicle } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);

  function openAdd() {
    setEditingVehicle(null);
    setShowModal(true);
  }

  function openEdit(vehicle) {
    setEditingVehicle(vehicle);
    setShowModal(true);
  }

  async function handleSave(data) {
    if (editingVehicle) {
      await updateVehicle(editingVehicle.id, {
        ...data,
        treadLastChecked: new Date().toISOString(),
      });
    } else {
      await addVehicle(data);
    }
    setShowModal(false);
  }

  function handleDelete(vehicle) {
    Alert.alert(
      'Delete vehicle',
      `Remove "${vehicle.name}" from HydroGuard?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteVehicle(vehicle.id) },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.screenTitle}>My Vehicles</Text>
          <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addBtnText}>Add vehicle</Text>
          </TouchableOpacity>
        </View>

        {vehicles.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="car-outline" size={40} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No vehicles yet</Text>
            <Text style={styles.emptyBody}>Add your vehicle to start tracking hydroplaning risk.</Text>
          </View>
        )}

        {vehicles.map(v => {
          const isActive = v.id === activeVehicleId;
          const treadStatus = getTreadStatus(v.treadDepthMm ?? 4);
          return (
            <View key={v.id} style={[styles.card, isActive && styles.cardActive]}>
              <View style={styles.cardHeader}>
                <View style={styles.cardLeft}>
                  <Ionicons name="car-sport-outline" size={18} color={isActive ? colors.accentLight : colors.textMuted} />
                  <View style={{ marginLeft: 10 }}>
                    <Text style={styles.cardName}>{v.name}</Text>
                    <Text style={styles.cardType}>
                      {VEHICLE_TYPES.find(t => t.key === v.vehicleType)?.label ?? v.vehicleType}
                    </Text>
                  </View>
                </View>
                {isActive && (
                  <View style={styles.activePill}>
                    <Text style={styles.activePillText}>Active</Text>
                  </View>
                )}
              </View>

              <TreadBar depthMm={v.treadDepthMm ?? 4} />
              <Text style={styles.lastChecked}>
                Last updated: {formatTreadDate(v.treadLastChecked)}
              </Text>

              <View style={styles.cardActions}>
                {!isActive && (
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => setActiveVehicle(v.id)}
                  >
                    <Text style={styles.actionBtnText}>Set active</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => openEdit(v)}
                >
                  <Ionicons name="pencil-outline" size={14} color={colors.textSecondary} />
                  <Text style={styles.actionBtnText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.actionBtnDanger]}
                  onPress={() => handleDelete(v)}
                >
                  <Ionicons name="trash-outline" size={14} color={colors.dangerLight} />
                  <Text style={[styles.actionBtnText, { color: colors.dangerLight }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <VehicleModal
        visible={showModal}
        vehicle={editingVehicle}
        onSave={handleSave}
        onClose={() => setShowModal(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.bg1 },
  scroll: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.md, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  screenTitle: { fontSize: 22, fontWeight: '500', color: colors.textPrimary },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.accent, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { fontSize: 13, fontWeight: '500', color: '#fff' },
  emptyState: { alignItems: 'center', gap: 10, paddingVertical: 40 },
  emptyTitle: { fontSize: 16, fontWeight: '500', color: colors.textPrimary },
  emptyBody: { fontSize: 13, color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  card: { backgroundColor: colors.bg2, borderRadius: radius.md, borderWidth: 0.5, borderColor: colors.border, padding: spacing.lg, gap: spacing.md },
  cardActive: { borderColor: colors.accent },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLeft: { flexDirection: 'row', alignItems: 'center' },
  cardName: { fontSize: 15, fontWeight: '500', color: colors.textPrimary },
  cardType: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  activePill: { backgroundColor: colors.accentBg, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  activePillText: { fontSize: 11, color: colors.accentLight, fontWeight: '500' },
  lastChecked: { fontSize: 11, color: colors.textMuted },
  cardActions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.bg3, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 7 },
  actionBtnDanger: { backgroundColor: colors.dangerBg },
  actionBtnText: { fontSize: 12, color: colors.textSecondary },
  // Modal styles
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.xl, borderBottomWidth: 0.5, borderBottomColor: colors.border },
  modalCancel: { fontSize: 16, color: colors.textSecondary },
  modalTitle: { fontSize: 16, fontWeight: '500', color: colors.textPrimary },
  modalSave: { fontSize: 16, color: colors.accent, fontWeight: '500' },
  modalBody: { flex: 1, padding: spacing.xl },
  section: { gap: 8 },
  sectionTitle: { fontSize: 13, fontWeight: '500', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.8 },
  sectionHint: { fontSize: 12, color: colors.textMuted, lineHeight: 18 },
  input: { backgroundColor: colors.bg2, borderWidth: 0.5, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, fontSize: 16, color: colors.textPrimary },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: { borderWidth: 0.5, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 8 },
  typeChipActive: { backgroundColor: colors.accentBg, borderColor: colors.accent },
  typeChipText: { fontSize: 13, color: colors.textSecondary },
  typeChipTextActive: { color: colors.accentLight },
  card: { backgroundColor: colors.bg2, borderRadius: radius.md, borderWidth: 0.5, borderColor: colors.border, padding: spacing.lg },
  guideTitle: { fontSize: 13, fontWeight: '500', color: colors.textSecondary, marginBottom: 4 },
  guideRow: { flexDirection: 'row', gap: 12 },
  guideDepth: { fontSize: 12, color: colors.textSecondary, width: 80 },
  guideDesc: { fontSize: 12, color: colors.textMuted, flex: 1 },
});
