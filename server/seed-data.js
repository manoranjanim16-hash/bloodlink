const firstNames = {
  female: [
    'Aadhya', 'Aishwarya', 'Ananya', 'Anitha', 'Bhavya', 'Deepa', 'Divya', 'Harini',
    'Janani', 'Kavitha', 'Keerthana', 'Lakshmi', 'Meera', 'Nandhini', 'Nila', 'Pavithra',
    'Priya', 'Radhika', 'Revathi', 'Sangeetha', 'Sneha', 'Soundarya', 'Thenmozhi', 'Vaishnavi',
    'Aditi', 'Anjali', 'Deepika', 'Ishita', 'Kavya', 'Neha', 'Pooja', 'Shreya'
  ],
  male: [
    'Ajay', 'Arjun', 'Ashwin', 'Bala', 'Dinesh', 'Gokul', 'Karthik', 'Madhan',
    'Manoj', 'Naveen', 'Pranav', 'Praveen', 'Raghav', 'Ramesh', 'Ravi', 'Sanjay',
    'Senthil', 'Suresh', 'Vignesh', 'Vijay', 'Aditya', 'Akash', 'Amit', 'Anand',
    'Deepak', 'Kiran', 'Rahul', 'Rohan', 'Vivek', 'Yash'
  ]
};

const lastNames = [
  'Anand', 'Balan', 'Bhat', 'Chandra', 'Das', 'Devi', 'Gopal', 'Iyer', 'Jain', 'Joseph',
  'Kannan', 'Kapoor', 'Kumar', 'Menon', 'Mishra', 'Mukherjee', 'Nair', 'Naidu', 'Patel',
  'Pillai', 'Prasad', 'Rao', 'Reddy', 'Roy', 'Shah', 'Sharma', 'Singh', 'Subramanian',
  'Varma', 'Verma'
];

const places = [
  { state: 'Tamil Nadu', district: 'Ariyalur', towns: ['Ariyalur', 'Jayankondam', 'Sendurai'] },
  { state: 'Tamil Nadu', district: 'Chengalpattu', towns: ['Chengalpattu', 'Madurantakam', 'Kelambakkam', 'Vandalur'] },
  { state: 'Tamil Nadu', district: 'Chennai', towns: ['Chennai', 'Perambur', 'Tondiarpet'] },
  { state: 'Tamil Nadu', district: 'Coimbatore', towns: ['Coimbatore', 'Pollachi', 'Mettupalayam', 'Valparai'] },
  { state: 'Tamil Nadu', district: 'Cuddalore', towns: ['Cuddalore', 'Chidambaram', 'Panruti', 'Neyveli'] },
  { state: 'Tamil Nadu', district: 'Dharmapuri', towns: ['Dharmapuri', 'Harur', 'Palacode'] },
  { state: 'Tamil Nadu', district: 'Dindigul', towns: ['Dindigul', 'Palani', 'Oddanchatram'] },
  { state: 'Tamil Nadu', district: 'Erode', towns: ['Erode', 'Bhavani', 'Gobichettipalayam'] },
  { state: 'Tamil Nadu', district: 'Kallakurichi', towns: ['Kallakurichi', 'Chinnasalem', 'Sankarapuram'] },
  { state: 'Tamil Nadu', district: 'Kancheepuram', towns: ['Kanchipuram', 'Uthiramerur', 'Walajabad'] },
  { state: 'Tamil Nadu', district: 'Kanniyakumari', towns: ['Nagercoil', 'Marthandam', 'Kuzhithurai'] },
  { state: 'Tamil Nadu', district: 'Karur', towns: ['Karur', 'Kulithalai', 'Aravakurichi'] },
  { state: 'Tamil Nadu', district: 'Krishnagiri', towns: ['Krishnagiri', 'Hosur', 'Denkanikottai'] },
  { state: 'Tamil Nadu', district: 'Madurai', towns: ['Madurai', 'Melur', 'Thirumangalam', 'Usilampatti'] },
  { state: 'Tamil Nadu', district: 'Mayiladuthurai', towns: ['Mayiladuthurai', 'Sirkazhi', 'Kuthalam'] },
  { state: 'Tamil Nadu', district: 'Nagapattinam', towns: ['Nagapattinam', 'Vedaranyam', 'Kilvelur'] },
  { state: 'Tamil Nadu', district: 'Namakkal', towns: ['Namakkal', 'Rasipuram', 'Tiruchengode'] },
  { state: 'Tamil Nadu', district: 'Nilgiris', towns: ['Udhagamandalam', 'Coonoor', 'Gudalur'] },
  { state: 'Tamil Nadu', district: 'Perambalur', towns: ['Perambalur', 'Kunnam', 'Veppanthattai'] },
  { state: 'Tamil Nadu', district: 'Pudukkottai', towns: ['Pudukkottai', 'Aranthangi', 'Keeranur'] },
  { state: 'Tamil Nadu', district: 'Ramanathapuram', towns: ['Ramanathapuram', 'Paramakudi', 'Rameswaram'] },
  { state: 'Tamil Nadu', district: 'Ranipet', towns: ['Ranipet', 'Arcot', 'Walajah'] },
  { state: 'Tamil Nadu', district: 'Salem', towns: ['Salem', 'Attur', 'Mettur', 'Edappadi'] },
  { state: 'Tamil Nadu', district: 'Sivaganga', towns: ['Sivaganga', 'Karaikudi', 'Devakottai'] },
  { state: 'Tamil Nadu', district: 'Tenkasi', towns: ['Tenkasi', 'Sankarankovil', 'Courtallam'] },
  { state: 'Tamil Nadu', district: 'Thanjavur', towns: ['Thanjavur', 'Kumbakonam', 'Pattukkottai'] },
  { state: 'Tamil Nadu', district: 'Theni', towns: ['Theni', 'Bodinayakanur', 'Periyakulam'] },
  { state: 'Tamil Nadu', district: 'Thoothukudi', towns: ['Thoothukudi', 'Kovilpatti', 'Tiruchendur'] },
  { state: 'Tamil Nadu', district: 'Tiruchirappalli', towns: ['Tiruchirappalli', 'Srirangam', 'Manapparai', 'Thuraiyur'] },
  { state: 'Tamil Nadu', district: 'Tirunelveli', towns: ['Tirunelveli', 'Palayamkottai', 'Ambasamudram'] },
  { state: 'Tamil Nadu', district: 'Tirupathur', towns: ['Tirupathur', 'Vaniyambadi', 'Ambur'] },
  { state: 'Tamil Nadu', district: 'Tiruppur', towns: ['Tiruppur', 'Udumalaipettai', 'Dharapuram'] },
  { state: 'Tamil Nadu', district: 'Tiruvallur', towns: ['Tiruvallur', 'Ponneri', 'Gummidipoondi'] },
  { state: 'Tamil Nadu', district: 'Tiruvannamalai', towns: ['Tiruvannamalai', 'Arani', 'Polur'] },
  { state: 'Tamil Nadu', district: 'Tiruvarur', towns: ['Tiruvarur', 'Mannargudi', 'Thiruthuraipoondi'] },
  { state: 'Tamil Nadu', district: 'Vellore', towns: ['Vellore', 'Gudiyatham', 'Katpadi'] },
  { state: 'Tamil Nadu', district: 'Viluppuram', towns: ['Viluppuram', 'Tindivanam', 'Gingee'] },
  { state: 'Tamil Nadu', district: 'Virudhunagar', towns: ['Virudhunagar', 'Sivakasi', 'Srivilliputhur'] },
  { state: 'Puducherry', district: 'Puducherry', towns: ['Puducherry', 'Ozhukarai'] },
  { state: 'Puducherry', district: 'Karaikal', towns: ['Karaikal', 'Thirunallar'] },
  { state: 'Kerala', district: 'Thiruvananthapuram', towns: ['Thiruvananthapuram', 'Neyyattinkara'] },
  { state: 'Kerala', district: 'Ernakulam', towns: ['Kochi', 'Aluva'] },
  { state: 'Kerala', district: 'Kozhikode', towns: ['Kozhikode', 'Vadakara'] },
  { state: 'Kerala', district: 'Thrissur', towns: ['Thrissur', 'Guruvayur'] },
  { state: 'Karnataka', district: 'Bengaluru Urban', towns: ['Bengaluru', 'Yelahanka'] },
  { state: 'Karnataka', district: 'Mysuru', towns: ['Mysuru', 'Nanjangud'] },
  { state: 'Karnataka', district: 'Dakshina Kannada', towns: ['Mangaluru', 'Puttur'] },
  { state: 'Karnataka', district: 'Belagavi', towns: ['Belagavi', 'Gokak'] },
  { state: 'Andhra Pradesh', district: 'Visakhapatnam', towns: ['Visakhapatnam', 'Anakapalle'] },
  { state: 'Andhra Pradesh', district: 'Guntur', towns: ['Guntur', 'Tenali'] },
  { state: 'Andhra Pradesh', district: 'Tirupati', towns: ['Tirupati', 'Chittoor'] },
  { state: 'Andhra Pradesh', district: 'Kurnool', towns: ['Kurnool', 'Adoni'] }
];

const hospitals = [
  'Government General Hospital',
  'Government Medical College Hospital',
  'District Headquarters Hospital',
  'Community Health Centre',
  'Red Cross Blood Bank',
  'Southern Star Multispeciality Hospital',
  'Riverbend Community Hospital',
  'LifeShare Blood Donation Camp'
];

module.exports = { firstNames, lastNames, places, hospitals };
