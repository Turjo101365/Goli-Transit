// All 16 authentic MRT-6 stations in Dhaka
export const MRT6_STATIONS = [
  { id: 'mrt_uttara_north', nameBn: 'উত্তরা উত্তর', nameEn: 'Uttara North', lat: 23.8694, lng: 90.3675 },
  { id: 'mrt_uttara_center', nameBn: 'উত্তরা সেন্টার', nameEn: 'Uttara Center', lat: 23.8598, lng: 90.3651 },
  { id: 'mrt_uttara_south', nameBn: 'উত্তরা দক্ষিণ', nameEn: 'Uttara South', lat: 23.8456, lng: 90.3631 },
  { id: 'mrt_pallabi', nameBn: 'পল্লবী', nameEn: 'Pallabi', lat: 23.8262, lng: 90.3642 },
  { id: 'mrt_mirpur_11', nameBn: 'মিরপুর ১১', nameEn: 'Mirpur 11', lat: 23.8191, lng: 90.3653 },
  { id: 'mrt_mirpur_10', nameBn: 'মিরপুর ১০', nameEn: 'Mirpur 10', lat: 23.8084, lng: 90.3682 },
  { id: 'mrt_kazipara', nameBn: 'কাজীপাড়া', nameEn: 'Kazipara', lat: 23.7992, lng: 90.3720 },
  { id: 'mrt_shewrapara', nameBn: 'শেওড়াপাড়া', nameEn: 'Shewrapara', lat: 23.7909, lng: 90.3755 },
  { id: 'mrt_agargaon', nameBn: 'আগারগাঁও', nameEn: 'Agargaon', lat: 23.7777, lng: 90.3802 },
  { id: 'mrt_bijoy_sarani', nameBn: 'বিজয় সরণি', nameEn: 'Bijoy Sarani', lat: 23.7664, lng: 90.3763 },
  { id: 'mrt_farmgate', nameBn: 'ফার্মগেট', nameEn: 'Farmgate', lat: 23.7602, lng: 90.3865 },
  { id: 'mrt_karwan_bazar', nameBn: 'কাওরান বাজার', nameEn: 'Karwan Bazar', lat: 23.7513, lng: 90.3927 },
  { id: 'mrt_shahbagh', nameBn: 'শাহবাগ', nameEn: 'Shahbagh', lat: 23.7395, lng: 90.3960 },
  { id: 'mrt_dhaka_university', nameBn: 'ঢাকা বিশ্ববিদ্যালয়', nameEn: 'Dhaka University', lat: 23.7319, lng: 90.3965 },
  { id: 'mrt_secretariat', nameBn: 'বাংলাদেশ সচিবালয়', nameEn: 'Bangladesh Secretariat', lat: 23.7300, lng: 90.4075 },
  { id: 'mrt_motijheel', nameBn: 'মতিঝিল', nameEn: 'Motijheel', lat: 23.7281, lng: 90.4191 }
];

export function findStationByNameOrId(query) {
  if (!query) return null;
  const q = String(query).trim().toLowerCase();
  return MRT6_STATIONS.find(
    (s) =>
      s.id.toLowerCase() === q ||
      s.nameBn.toLowerCase() === q ||
      s.nameEn.toLowerCase() === q ||
      q.includes(s.nameBn.toLowerCase()) ||
      q.includes(s.nameEn.toLowerCase())
  );
}
