import React, { useEffect, useMemo, useState } from 'react';
import { SafeAreaView, View, Text, TextInput, FlatList, TouchableOpacity, Alert, ScrollView, Modal, Platform } from 'react-native';
import { useDispatch } from 'react-redux';
import { addInvoice } from '../store/slices/invoicesSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import RNPrint from 'react-native-print';
import SignatureScreen from 'react-native-signature-canvas';
import ItemRow from '../components/ItemRow';
import PaymentRow from '../components/PaymentRow';
import { currency } from '../utils/currency';
import { buildInvoiceHTML } from '../pdf/dfTemplate';

const styles = {
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  header: { padding: 16, backgroundColor: '#111827', borderBottomWidth: 1, borderBottomColor: '#1f2937' ,marginTop:40},
  headerTxt: { color: 'white', fontSize: 18, fontWeight: '700' },
  sectionTitle: { color: '#e5e7eb', fontSize: 16, fontWeight: '600', marginTop: 16, marginBottom: 8, paddingHorizontal: 16 },
  row: { flexDirection: 'row', gap: 10, paddingHorizontal: 16 ,marginBottom:10},
  input: { flex: 1, backgroundColor: '#111827', color: 'white', borderWidth: 1, borderColor: '#374151', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  addBtn: { backgroundColor: '#2563eb', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12 },
  addBtnText: { color: 'white', fontWeight: '700'},
  actionBar: { flexDirection: 'row', gap: 10, padding: 16 },
  action: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12 },
  actionText: { color: 'white', fontWeight: '700' },
  card: { marginHorizontal: 16, backgroundColor: '#0b1220', borderWidth: 1, borderColor: '#1f2937', borderRadius: 14, padding: 12 ,marginTop:20},
  label: { color: '#9ca3af', fontSize: 12, marginBottom: 6 },
  value: { color: 'white', fontSize: 16, fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#1f2937', marginVertical: 12 },
  badge: { color: '#a78bfa', fontWeight: '700' },
};

const DEFAULT_BANK = {
  companyName: 'Bhavna Marble',
  accountNumber: 'xxxxxx',
  ifsc: 'XXXXX',
  swift: 'XXXXXX',
  bankName: 'XXXXXXX',
  branch: 'XXXXX',
};

export default function BillingScreen(){
  const dispatch = useDispatch();
  const [invoiceNo, setInvoiceNo] = useState('');
  const [date, setDate] = useState(new Date());
  const [dueDate, setDueDate] = useState('');

  // Client details
  const [clientName, setClientName] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [clientGST, setClientGST] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');

  // Items
  const [items, setItems] = useState([ { id: 1, name: '', qty: 1, price: 0 } ]);

  // Taxes (in %)
  const [sgst, setSgst] = useState(9);
  const [cgst, setCgst] = useState(9);

  // Payments (partial management)
  const [payments, setPayments] = useState([]); // {id, amount, note, date}

  // Signature
  const [signature, setSignature] = useState(null); // base64 PNG
  const [sigOpen, setSigOpen] = useState(false);

  const totals = useMemo(() => {
    const subTotal = items.reduce((sum, it) => sum + Number(it.qty || 0) * Number(it.price || 0), 0);
    const sgstAmt = (subTotal * Number(sgst || 0)) / 100;
    const cgstAmt = (subTotal * Number(cgst || 0)) / 100;
    const grand = subTotal + sgstAmt + cgstAmt;
    const paid = payments.reduce((s, p) => s + Number(p.amount || 0), 0);
    const due = Math.max(0, grand - paid);
    return { subTotal, sgstAmt, cgstAmt, grand, paid, due };
  }, [items, sgst, cgst, payments]);

  useEffect(() => {
    (async () => {
      const next = await nextInvoiceNumber();
      setInvoiceNo(next);
    })();
  }, []);

  const nextInvoiceNumber = async () => {
    try {
      const key = 'LAST_INVOICE_NUMBER';
      const today = new Date();
      const y = today.getFullYear();
      const m = String(today.getMonth() + 1).padStart(2, '0');
      const d = String(today.getDate()).padStart(2, '0');
      const prefix = `INV-${y}${m}${d}-`;
      const last = (await AsyncStorage.getItem(key)) || '';
      let n = 1;
      if (last.startsWith(prefix)) {
        n = parseInt(last.replace(prefix, ''), 10) + 1;
      }
      const current = `${prefix}${String(n).padStart(3, '0')}`;
      await AsyncStorage.setItem(key, current);
      return current;
    } catch (e) {
      return `INV-${Date.now()}`;
    }
  };

  const handleReSet = async () => {
  setClientName('');
  setClientAddress('');
  setClientGST('');
  setVehicleNo('');
  setDate(new Date());
  setDueDate('');
  setItems([{ id: 1, name: '', qty: 1, price: 0 }]);
  setSgst(9);
  setCgst(9);
  setPayments([]);
  setSignature(null);

  // Generate a fresh invoice number
  const next = await nextInvoiceNumber();
  setInvoiceNo(next);

  Alert.alert('Reset', 'Invoice form cleared');
};
  const addItem = () => setItems((prev) => [...prev, { id: Date.now(), name: '', qty: 1, price: 0 }]);
  const updateItem = (id, patch) => setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  const removeItem = (id) => setItems((prev) => prev.filter((it) => it.id !== id));

  const addPayment = () => setPayments((prev) => [...prev, { id: Date.now(), amount: 0, note: '' , date: new Date().toISOString().slice(0,10)}]);
  const updatePayment = (id, patch) => setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const removePayment = (id) => setPayments((prev) => prev.filter((p) => p.id !== id));

  const handleSignature = (sig) => { setSignature(sig); setSigOpen(false); };

  const validate = () => {
    if (!clientName.trim()) return 'Please enter client Name';
    if (!clientAddress.trim()) return 'Please enter Address';
    if (items.length === 0 || items.every((i) => !i.name || Number(i.qty) <= 0)) return 'Please add at least one valid item';
    return null;
  };

  const buildInvoiceObject = () => ({
    id: `${invoiceNo}`,
    invoiceNo,
    date: date.toISOString().slice(0,10),
    dueDate: dueDate || null,
    client: { name: clientName, address: clientAddress, gst: clientGST, vehicleNo },
    items,
    taxes: { sgst: Number(sgst), cgst: Number(cgst) },
    totals,
    bank: DEFAULT_BANK,
    signature,
    payments,
  });

  const saveToRedux = () => {
    const err = validate();
    if (err) { Alert.alert('Validation', err); return; }
    const inv = buildInvoiceObject();
    dispatch(addInvoice(inv));
    Alert.alert('Saved', 'Invoice saved to history');
    onPrint()
  };

  const onGeneratePDF = async () => {
    const err = validate();
    if (err) { Alert.alert('Validation', err); return; }
    try {
      const inv = buildInvoiceObject();
      const options = {
        html: buildInvoiceHTML(inv),
        fileName: `${invoiceNo}`,
        directory: Platform.OS === 'android' ? 'Documents' : 'docs',
      };
      const pdf = await RNHTMLtoPDF.convert(options);
      Alert.alert('PDF Ready', `Saved to: ${pdf.filePath}`);
      return pdf.filePath;
    } catch (e) {
      Alert.alert('PDF Error', e?.message || 'Failed to generate PDF');
    }
  };

  const onPrint = async () => {
    const path = await onGeneratePDF();
    if (!path) return;
    await RNPrint.print({ filePath: path });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTxt}>Bhavana Marble</Text>
        <Text style={{ color: '#9ca3af', marginTop: 4 }}>Invoice: {invoiceNo}</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <Text style={styles.sectionTitle}>Client Details</Text>
        <View style={styles.row}>
          <TextInput placeholder="Name" placeholderTextColor="#6b7280" style={styles.input} value={clientName} onChangeText={setClientName} />
          <TextInput placeholder="Address" placeholderTextColor="#6b7280" style={styles.input} value={clientAddress} onChangeText={setClientAddress} />
        </View>
        <View style={styles.row}>
          <TextInput placeholder="Client GST No." placeholderTextColor="#6b7280" style={styles.input} value={clientGST} onChangeText={setClientGST} autoCapitalize='characters' />
          <TextInput placeholder="Vehicle No." placeholderTextColor="#6b7280" style={styles.input} value={vehicleNo} onChangeText={setVehicleNo} autoCapitalize='characters' />
        </View>
        <View style={styles.row}>
          <TextInput placeholder="Invoice Date (YYYY-MM-DD)" placeholderTextColor="#6b7280" style={styles.input} value={date.toISOString().slice(0,10)} onChangeText={(t)=>{const d=new Date(t); if(!isNaN(d)) setDate(d)}} />
          <TextInput placeholder="Due Date (YYYY-MM-DD)" placeholderTextColor="#6b7280" style={styles.input} value={dueDate} onChangeText={setDueDate} />
        </View>

        <Text style={styles.sectionTitle}>Items</Text>
        <FlatList
          data={items}
          keyExtractor={(it) => String(it.id)}
          renderItem={({ item }) => (
            <ItemRow item={item} onChange={updateItem} onDelete={() => removeItem(item.id)} />
          )}
          ListFooterComponent={() => (
            <View style={{ paddingHorizontal: 16, marginTop: 8,flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity style={styles.addBtn} onPress={addItem}><Text style={styles.addBtnText}>+ Add Item</Text></TouchableOpacity>
            </View>
          )}
        />

        <Text style={styles.sectionTitle}>GST</Text>
        <View style={styles.row}>
          <TextInput keyboardType='numeric' placeholder="SGST %" placeholderTextColor="#6b7280" style={styles.input} value={String(sgst)} onChangeText={(t)=>setSgst(t.replace(/[^0-9.]/g,''))} />
          <TextInput keyboardType='numeric' placeholder="CGST %" placeholderTextColor="#6b7280" style={styles.input} value={String(cgst)} onChangeText={(t)=>setCgst(t.replace(/[^0-9.]/g,''))} />
        </View>

        <Text style={styles.sectionTitle}>Payments (Partial allowed)</Text>
        <FlatList
          data={payments}
          keyExtractor={(p) => String(p.id)}
          renderItem={({ item }) => (
            <PaymentRow payment={item} onChange={updatePayment} onDelete={() => removePayment(item.id)} />
          )}
          ListFooterComponent={() => (
            <View style={{ paddingHorizontal: 16, marginTop: 8, flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity style={[styles.addBtn,{backgroundColor:'#059669'}]} onPress={addPayment}><Text style={styles.addBtnText}>+ Add Payment</Text></TouchableOpacity>
              <View style={{ alignItems:'flex-end', flex:1, marginLeft:10 }}>
                <Text style={{ color:'#9ca3af' }}>Paid: <Text style={styles.badge}>{currency(totals.paid)}</Text></Text>
                <Text style={{ color:'#9ca3af' }}>Due: <Text style={[styles.badge,{color: totals.due>0 ? '#fca5a5' : '#86efac'}]}>{currency(totals.due)}</Text></Text>
              </View>
            </View>
          )}
        />

        <View style={styles.card}>
          <Text style={styles.label}>Summary</Text>
          <View style={{ flexDirection:'row', justifyContent:'space-between' }}>
            <Text style={{ color:'#e5e7eb' }}>Subtotal</Text>
            <Text style={styles.value}>{currency(totals.subTotal)}</Text>
          </View>
          <View style={{ flexDirection:'row', justifyContent:'space-between', marginTop:6 }}>
            <Text style={{ color:'#e5e7eb' }}>SGST ({sgst}%)</Text>
            <Text style={styles.value}>{currency(totals.sgstAmt)}</Text>
          </View>
          <View style={{ flexDirection:'row', justifyContent:'space-between', marginTop:6 }}>
            <Text style={{ color:'#e5e7eb' }}>CGST ({cgst}%)</Text>
            <Text style={styles.value}>{currency(totals.cgstAmt)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={{ flexDirection:'row', justifyContent:'space-between' }}>
            <Text style={{ color:'#e5e7eb' }}>Grand Total</Text>
            <Text style={[styles.value,{fontSize:18}]}>{currency(totals.grand)}</Text>
          </View>
        </View>

        {/* <Text style={styles.sectionTitle}>Signature</Text>
        <View style={{ paddingHorizontal:16, flexDirection:'row', gap:10 }}>
          <TouchableOpacity style={[styles.action,{ backgroundColor:'#6d28d9'}]} onPress={()=>setSigOpen(true)}>
            <Text style={styles.actionText}>{signature ? 'Edit Signature' : 'Add Signature'}</Text>
          </TouchableOpacity>
        </View> */}

        {/* <Text style={styles.sectionTitle}>Actions</Text> */}
        <View style={styles.actionBar}>
          <TouchableOpacity style={[styles.action,{ backgroundColor:'#16a34a'}]} onPress={saveToRedux}>
            <Text style={styles.actionText}>Save & Print</Text>
          </TouchableOpacity>
          {/* <TouchableOpacity style={[styles.action,{ backgroundColor:'#1f2937'}]} onPress={onGeneratePDF}>
            <Text style={styles.actionText}>Generate PDF</Text>
          </TouchableOpacity> */}
          <TouchableOpacity style={[styles.action,{ backgroundColor:'#2563eb'}]} onPress={handleReSet}>
            <Text style={styles.actionText}>Re-Set</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* <Modal visible={sigOpen} animationType="slide">
        <SafeAreaView style={{ flex:1, backgroundColor:'white' }}>
          <SignatureScreen
            onOK={handleSignature}
            onEmpty={() => setSigOpen(false)}
            onClear={() => {}}
            onCancel={() => setSigOpen(false)}
            descriptionText="Sign above"
            webStyle={`.m-signature-pad--footer {display: none;}`}
          />
        </SafeAreaView>
      </Modal> */}
    </SafeAreaView>
  );
}