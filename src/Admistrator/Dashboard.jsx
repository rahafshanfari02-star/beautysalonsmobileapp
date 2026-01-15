import { 
  View, 
  Text, 
  ScrollView, 
  ActivityIndicator, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions, 
  StatusBar 
} from 'react-native'
import React, { useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons' 
import { colors } from '../Colors'
import { supabase } from '../databaseConnection'

const { width } = Dimensions.get('window');

const DonutChart = ({ total, value, label, color }) => {
    const circumference = 2 * Math.PI * 40;
    const percentage = total > 0 ? (value / total) : 0;
    const offset = circumference - (percentage * circumference);

    return (
        <View style={styles.donutCard}>
            <Text style={styles.donutHeader}>{label} ({value})</Text>
            <View style={styles.donutChartContainer}>
                <View style={[styles.outerCircle, {borderColor: color + '50'}]}>
                    <View style={[styles.innerCircle]}>
                        <Text style={styles.donutValue}>{Math.round(percentage * 100)}%</Text>
                        <Text style={styles.donutSubtext}>Total</Text>
                    </View>
                </View>
            </View>
        </View>
    );
};


const ResourceBarChart = ({ data }) => {
  const maxValue = Math.max(...data.map(d => d.value)) || 1; 

  return (
    <View style={[styles.chartContainer, {marginTop: 15}]}>
      <Text style={styles.chartTitle}>Resource Overview</Text>
      <View style={styles.barChartRow}>
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * 120;
          return (
            <View key={index} style={styles.barColumn}>
              <Text style={styles.barValue}>{item.value}</Text>
              <View style={[styles.barVisual, { height: barHeight, backgroundColor: item.color }]} />
              <Text style={styles.barLabel}>{item.label}</Text>
            </View>
          )
        })}
      </View>
    </View>
  );
};

const ReservationProgressBar = ({ total, canceled, upcoming }) => {
  if (total === 0) return null;
  
  const booked = total - canceled;
  const bookedPercent = (booked / total) * 100;
  const canceledPercent = (canceled / total) * 100;

  return (
    <View style={styles.chartContainer}>
      <View style={{flexDirection:'row', justifyContent:'space-between', marginBottom: 10}}>
        <Text style={styles.chartTitle}>Reservation Health</Text>
        <Text style={styles.chartSubtitle}>{total} Total Orders</Text>
      </View>
      
      <View style={styles.progressBarBackground}>
        <View style={{ width: `${bookedPercent}%`, backgroundColor: '#2ECC71', height: '100%' }} />
        <View style={{ width: `${canceledPercent}%`, backgroundColor: '#E74C3C', height: '100%' }} />
      </View>
    </View>
  );
};


const GridCard = ({ title, value, icon, color }) => (
  <View style={styles.gridCard}>
    <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
      <MaterialCommunityIcons name={icon} size={22} color={color} />
    </View>
    <View>
       <Text style={styles.gridValue}>{value}</Text>
       <Text style={styles.gridLabel}>{title}</Text>
    </View>
    <View style={[styles.cardShape, { backgroundColor: color }]} />
  </View>
);

export default function Dashboard({ navigation }) {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    services: 0, sections: 0, customers: 0, staffs: 0, feedback: 0,
    reservations_total: 0, reservations_upcoming: 0, reservations_canceled: 0, revenue: 0,
  })

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const today = new Date().toISOString().split('T')[0]
        const servicesRes = await supabase.from('services').select('id', { count: 'exact' })
        const sectionsRes = await supabase.from('sections').select('id', { count: 'exact' })
        const customersRes = await supabase.from('users').select('id', { count: 'exact' })
        const staffsRes = await supabase.from('staff').select('id', { count: 'exact' })
        const feedbackRes = await supabase.from('customers_feedback').select('id', { count: 'exact' })
        const reservationsRes = await supabase.from('reservations').select('id', { count: 'exact' })
        const upcomingRes = await supabase.from('reservations').select('id', { count: 'exact' }).gte('service_date', today).eq('status', 'Booked')
        const canceledRes = await supabase.from('reservations').select('id', { count: 'exact' }).eq('status', 'Canceled')
        const revenueRes = await supabase.from('reservations').select('total').gte('service_date', today).eq('status', 'Booked'); 
        
        const revenue = revenueRes.data ? revenueRes.data.reduce((acc, row) => acc + parseFloat(row.total || 0), 0) : 0;

        setStats({
          services: servicesRes.count || 0, sections: sectionsRes.count || 0, customers: customersRes.count || 0, 
          staffs: staffsRes.count || 0, feedback: feedbackRes.count || 0, reservations_total: reservationsRes.count || 0, 
          reservations_upcoming: upcomingRes.count || 0, reservations_canceled: canceledRes.count || 0, revenue: revenue,
        })
      } catch (err) { console.log(err) } finally { setLoading(false) }
    }
    load()
  }, [])

  const ActionButton = ({ title, icon, route, color }) => (
    <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate(route)}>
      <View style={[styles.actionIconBox, { backgroundColor: color + '20' }]}>
        <MaterialCommunityIcons name={icon} size={22} color={color} />
      </View>
      <Text style={styles.actionText}>{title}</Text>
      <MaterialCommunityIcons name="chevron-right" size={20} color="#ccc" style={{marginLeft:'auto'}}/>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.accent} />
      
      {/* 1. Header Shape */}
      <View style={[styles.headerShape, { backgroundColor: colors.accent }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.appName}>Smart Salon</Text>
            <Text style={styles.appTag}>Salon Management</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {loading ? (
           <ActivityIndicator size="large" color={colors.accent} style={{marginTop: 50}} />
        ) : (
          <>
            {/* 2. Revenue Card (Hero) */}
            <View style={styles.heroCard}>
                <View>
                    <Text style={styles.heroLabel}>Total Revenue (Current Period)</Text>
                    <Text style={styles.heroValue}>OMR {Math.round(stats.revenue)}</Text>
                </View>
                <View style={styles.heroIcon}>
                    <MaterialCommunityIcons name="chart-line-variant" size={32} color="#fff" />
                </View>
            </View>

            <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                {/* Donut Chart */}
                <DonutChart 
                    total={stats.reservations_total || 1} 
                    value={stats.reservations_upcoming} 
                    label="Upcoming"
                    color="#E67E22" 
                />
                 <DonutChart 
                    total={stats.reservations_total || 1} 
                    value={stats.feedback} 
                    label="Feedback"
                    color="#3498DB"
                />
            </View>
            
            {/* Health Bar Chart */}
            <ReservationProgressBar 
              total={stats.reservations_total} 
              canceled={stats.reservations_canceled} 
              upcoming={stats.reservations_upcoming}
            />

            {/* 4. The "Old Cards" Grid */}
            <Text style={styles.sectionTitle}>Key Resources</Text>
            <View style={styles.gridContainer}>
                <GridCard title="Services" value={stats.services} icon="content-cut" color="#3498DB" />
                <GridCard title="Sections" value={stats.sections} icon="floor-plan" color="#9B59B6" />
                <GridCard title="Customers" value={stats.customers} icon="account-group" color="#16A085" />
                <GridCard title="Staff" value={stats.staffs} icon="id-card" color="#2C3E50" />
            </View>
            
            {/* 5. Bar Chart (Comparison) */}
            <ResourceBarChart 
              data={[
                { label: 'Cust.', value: stats.customers, color: '#3498DB' },
                { label: 'Staff', value: stats.staffs, color: '#9B59B6' },
                { label: 'Serv.', value: stats.services, color: '#F1C40F' },
                { label: 'Sect.', value: stats.sections, color: '#E67E22' },
              ]}
            />
            
            {/* 6. Actions List */}
            <Text style={[styles.sectionTitle, {marginTop: 20}]}>Management Access</Text>
            <View style={styles.actionList}>
                <ActionButton title="Manage Reservations" icon="calendar-check" route="ManageReservations" color="#E67E22" />
                <ActionButton title="Manage Services" icon="clock" route="ManageServices" color="#E67E22" />
                <ActionButton title="Manage Sections" icon="tags" route="ManageSections" color="#E67E22" />
                <ActionButton title="Customers List" icon="account-box" route="ManageCustomers" color="#16A085" />
                <ActionButton title="Staff List" icon="shield-account" route="ManageStaffs" color="#2C3E50" />
                <ActionButton title="Customer Feedback" icon="message-star" route="ManageFeedback" color="#F1C40F" />
            </View>

            <TouchableOpacity style={styles.logoutBtn} onPress={async () => {
                    await supabase.auth.signOut(); 
                    navigation.replace('Login'); 
                }}>
                <Text style={{color: '#E74C3C', fontWeight:'600'}}>Sign Out</Text>
            </TouchableOpacity>
            
            <View style={{height: 30}} />
          </>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F9FC' },
  // Header
  headerShape: {
    height: 150, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, paddingTop: 45, 
    paddingHorizontal: 20, position: 'absolute', width: '100%', zIndex: 0,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  appName: { color: '#fff', fontSize: 24, fontWeight: '800' },
  appTag: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  profileBtn: { backgroundColor: '#fff', padding: 8, borderRadius: 20 },
  scrollContainer: { paddingTop: 110, paddingHorizontal: 20, paddingBottom: 20 },

  // Hero Card (Revenue)
  heroCard: {
    backgroundColor: '#f13bc3', borderRadius: 18, padding: 24, flexDirection: 'row', 
    justifyContent: 'space-between', alignItems: 'center', marginBottom: 20,
    elevation: 8, shadowColor: '#000', shadowOffset: {width:0, height:4}, shadowOpacity: 0.3, shadowRadius: 5,
  },
  heroLabel: { color: '#000', fontSize: 13, fontWeight: '600', textTransform: 'uppercase' },
  heroValue: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginTop: 4 },
  heroIcon: { 
    //backgroundColor: '#ffffffff', 
    padding: 12, 
    borderRadius: 16 },

  // --- Chart General Styles ---
  chartContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginVertical: 20,
    elevation: 2,
  },
  chartTitle: { fontSize: 16, fontWeight: '700', color: '#2C3E50' },
  chartSubtitle: { fontSize: 12, color: '#95A5A6' },
  
  // Progress Bar
  progressBarBackground: {
    height: 14, backgroundColor: '#F0F3F4', borderRadius: 7, flexDirection: 'row', overflow: 'hidden',
  },

  // Vertical Bar Chart
  barChartRow: {
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 160, 
    paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#F0F3F4',
  },
  barColumn: { alignItems: 'center', justifyContent: 'flex-end', width: 40 },
  barVisual: { width: 12, borderRadius: 6, marginBottom: 8 },
  barValue: { fontSize: 10, fontWeight: '700', color: '#7F8C8D', marginBottom: 4 },
  barLabel: { fontSize: 11, color: '#7F8C8D', fontWeight: '600' },

  // Donut Chart
  donutCard: {
      width: (width - 60) / 2, // Half the screen minus padding
      backgroundColor: '#fff',
      borderRadius: 16,
      padding: 15,
      alignItems: 'center',
      elevation: 2,
  },
  donutHeader: { fontSize: 14, fontWeight: '700', color: '#2C3E50', marginBottom: 10 },
  donutChartContainer: { 
      width: 100, 
      height: 100, 
      alignItems: 'center', 
      justifyContent: 'center',
  },
  outerCircle: {
      width: 90,
      height: 90,
      borderRadius: 45,
      borderWidth: 8, // Simulate the ring thickness
      justifyContent: 'center',
      alignItems: 'center',
  },
  innerCircle: {
      width: 70, 
      height: 70, 
      borderRadius: 35, 
      backgroundColor: '#F7F9FC',
      position: 'absolute',
      justifyContent: 'center',
      alignItems: 'center',
  },
  donutValue: { fontSize: 18, fontWeight: 'bold', color: '#2C3E50' },
  donutSubtext: { fontSize: 10, color: '#95A5A6' },


  // Grid Cards
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#2C3E50', marginBottom: 12 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCard: {
    width: '48%', backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 15,
    elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4,
    overflow: 'hidden', position: 'relative',
  },
  iconContainer: {
    width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  gridValue: { fontSize: 22, fontWeight: 'bold', color: '#2C3E50' },
  gridLabel: { fontSize: 13, color: '#95A5A6' },
  cardShape: {
    position: 'absolute', bottom: -15, right: -15, width: 60, height: 60, borderRadius: 30, opacity: 0.1,
  },

  // Actions List
  actionList: { backgroundColor: '#fff', borderRadius: 16, padding: 8, elevation: 2 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F5F7FA' },
  actionIconBox: {
    width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15,
  },
  actionText: { fontSize: 15, fontWeight: '600', color: '#34495E' },
  logoutBtn: {
    marginTop: 25, alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20, 
    borderWidth: 1, borderColor: '#E74C3C',
  }
})