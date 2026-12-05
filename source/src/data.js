// All content comes from "Vignesh L.S. - Master Info.docx". Nothing here is invented.
export const PROFILE = {
  name: 'Vignesh L.S.',
  title: 'Assistant Professor and Head, Faculty of Computing',
  sub: 'Ph.D. Scholar, Quantum Computing and Post-Quantum Cryptography',
  location: 'Theni, Tamil Nadu, India',
  email: 'lsisreviving@gmail.com',
  phone: '98657 17042',
  site: 'lsisreviving.weebly.com',
  github: 'vigneshls',
  orcid: '0000-0003-3084-4821',
  summary:
    'Assistant Professor at Nadar Saraswathi College of Engineering and Technology (NSCET), Theni, with 15+ years of teaching in computer science, security and data science, and Head of the Faculty of Computing (CSE, IT, AI&DS). Ph.D. scholar at Anna University researching quantum computing and post-quantum cryptography for securing medical records.',
}

export const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'journey', label: 'Journey' },
  { id: 'research', label: 'Research' },
  { id: 'teaching', label: 'Teaching' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'recognition', label: 'Recognition' },
  { id: 'contact', label: 'Contact' },
]

export const STATS = [
  { value: 15, suffix: '+', label: 'years teaching' },
  { value: 11, suffix: '', label: 'institutional software platforms designed and mentored' },
  { value: 10000, suffix: '', label: 'users on the transport system (approx.)', approx: true },
  { value: 2, suffix: '', label: 'Smart India Hackathon first prizes mentored' },
]

export const EXPERIENCE = [
  {
    role: 'Assistant Professor, Computer Science and Engineering',
    org: 'Nadar Saraswathi College of Engineering and Technology (NSCET), Theni',
    when: 'July 2013 to present',
    points: [
      'Head of the Faculty of Computing (CSE, IT, AI&DS) and Head of the CSE Department: academic planning, timetables, accreditation documentation and faculty coordination across three departments.',
      'Lead designer and mentor of 11 institutional software platforms, guiding the project teams.',
      'Placement Cell Coordinator (2014-2016) and Fine Arts Cell Coordinator; organiser of the WAVES cultural fest since 2014 and of 15+ FDPs, symposiums and workshops.',
    ],
  },
  {
    role: 'Software Developer',
    org: 'Effyiss Software Technologies',
    when: 'June 2012 to March 2013',
    points: [
      'Built an Employee Task and Management System and an Educational Consultancy Management System (admissions tracking and task automation) in C#.NET and SQL Server 2005.',
    ],
  },
  {
    role: 'Lecturer, Computer Science and Engineering',
    org: 'Theni Kammavar Sangam College of Technology',
    when: 'August 2010 to May 2012',
    points: [],
  },
  {
    role: 'Lecturer, Information Technology',
    org: 'Bharath Niketan Engineering College',
    when: 'August 2009 to July 2010',
    points: [],
  },
]

export const EDUCATION = [
  { degree: 'Ph.D., Quantum Computing and Post-Quantum Cryptography', inst: 'Anna University, Chennai', year: 'Pursuing', result: 'Coursework completed' },
  { degree: 'M.E., Computer Science and Engineering', inst: 'Anna University of Technology, Madurai', year: '2014', result: 'CGPA 7.74' },
  { degree: 'B.E., Computer Science and Engineering', inst: 'Bharath Niketan Engineering College, Aundipatty', year: '2009', result: '75%' },
]

export const RESEARCH = {
  intro:
    'My Ph.D. work is on quantum computing and post-quantum cryptography algorithms for securing sensitive health data. Related interests: medical record encryption and non-repudiation, cloud and edge security, medical AI, and plant disease detection. Manuscripts under revision or in preparation: streaming Kyber-768 with a hybrid QKD bootstrap for medical imaging, and a post-quantum transparent break-glass design for electronic medical records.',
  journals: [
    { t: 'Performance Characterization of Quantum-Safe Break-Glass Access for Electronic Medical Records', v: 'IRJAEH, 2026', doi: '10.47392/IRJAEH.2026.0638' },
    { t: 'Machine Learning Based Epilepsy Detection Using EEG Data', v: 'Indian Journal of Natural Sciences' },
    { t: 'Tri-Sec for Files using AWS', v: 'International Journal of Applied Engineering and Research, April 2015' },
  ],
  conferences: [
    { t: 'A Hash-Chain Long-Term Integrity Proof with PQC-Migration Hooks for 120-Year Medical Archives', v: 'ICAETI 2026, Sri Ranganathar Institute of Engineering and Technology, Coimbatore (oral presentation)' },
    { t: 'Optimizing Resource Management and Data Security in Cloud Computing Environments', v: 'ICONAT 2024' },
    { t: "Alzheimer's Disease Detection using Multi-Atlas Segmentation Based on Temporal Group Sparse Regression", v: 'ICCAMS 2023', doi: '10.1109/iccams60113.2023.10526013' },
    { t: 'Sign Language Recognition using CNN and LDA', v: 'ICEICCCE 2022', badge: 'Best Paper Award' },
    { t: 'Tri-Sec for Files using AWS', v: 'ICRTSET 2019, Cuddalore' },
    { t: 'Keyloggers Software Detection Techniques', v: 'ISCO 2016, Karpagam College of Engineering, Coimbatore', doi: '10.1109/isco.2016.7726880' },
    { t: 'Cloud Storage System by SEC with Protected Data Forwarding', v: 'ICRCCT 2014, St. Michael College of Engineering and Technology' },
  ],
  patents: [
    { t: 'AI-powered Environmental Pollution Control System for Smart Cities', n: '202441015598' },
    { t: 'Machine Learning-Based Traffic Shaping for Enhanced Communication Efficiency', n: '202541054875' },
  ],
}

export const LEADERSHIP = {
  intro:
    'I was part of the team behind 11 institutional software platforms and led it as lead architect and designer, mentoring the project teams throughout. The platforms cover administration, academics, transport, placement, hostel and admissions, and are built mainly on Angular and Node.js, with Docker where deployment needed it. The team also delivered Class In-Charge, Library and Event Management Systems.',
  platforms: [
    'College Website (nscet.org)', 'IQ Arena', 'NSCET-Marks Hub', 'NEXUS ERP', 'Read Hive (college and school)',
    'Transport Management System', 'School Academic and Administrative Management System', 'Placement Management System',
    'Hostel Management System', 'Admission Management System', 'NS Spark Website',
  ],
  systems: [
    { t: 'Transport Management System', d: 'Bus tracking and transport administration with map-based tracking on OpenStreetMap, serving about 10,000 users.' },
    { t: 'NEXUS ERP', d: 'Modular campus ERP with Student, Faculty, Attendance, Timetable and CMS modules,.' },
    { t: 'School Academic and Administrative Management System', d: 'Computes sections and teacher requirements from student strength using CBSE and Matriculation norms, generates faculty timetables and loads faculty data from an Excel template.' },
    { t: 'NS Spark Website', d: 'Project-tracking portal with role-based panels, faculty and student timesheets with project-lead approval, and PDF daily and monthly reports.' },
  ],
}

export const IMPACT = {
  mentoring: [
    { t: 'Team Halaqat', d: 'First prize (Rs 1 lakh), Smart India Hackathon 2022. An NLP, AI and IoT solution for vernacular-medium students.' },
    { t: 'Team TechTitans3', d: 'First prize (Rs 1 lakh), Smart India Hackathon 2023. EcoTrack, a web portal for the Ministry of Environment.' },
    { t: 'NSCET Hackathon 2024', d: 'Runner-up team (Rs 5,000). Audio and video translation using NLP.' },
    { t: 'MetaVerse student project', d: 'Best Guide award.' },
  ],
  recognition: [
    'Dr. Kalam Best Professor Award 2023, World Youth Federation (state level)',
    'Best Technical Trainer, Placement Day, NSCET',
    'Certificate of Coordination, National Network Security Championship-India (ACM IIT Delhi, with Network Bulls), 2014',
  ],
  courses: [
    ['Security', 'Cryptography and Network Security, Data and Information Security, Cyber Forensics'],
    ['Data science and AI', 'Machine Learning, Foundations of Data Science, Fundamentals of Data Science and Analytics'],
    ['Cloud and distributed', 'Cloud Computing, Grid and Cloud Computing, Distributed Systems'],
    ['Databases', 'Database Management Systems, Database Design and Management'],
    ['Programming', 'Problem Solving and Python Programming, Computer Programming, Data Structures, Design and Analysis of Algorithm, Object Oriented Analysis and Design'],
    ['Other', 'Human Computer Interaction, Geographic Information Systems, Total Quality Management, Environmental Science and Engineering'],
  ],
  outreach: [
    'Resource person on GitHub (10 July 2023 and 30 August 2024), Nadar Saraswathi College of Arts and Science',
    'Guest speaker, "Python and its Application", Solamalai College of Engineering, 19 September 2018',
    'Trainer, Value Added Course on Python Programming, Nadar Saraswathi College of Arts and Science, 2018-19',
    'Study-resource website lsisreviving.weebly.com and the YouTube channel In Finite Tutorials (500+ subscribers), teaching engineering concepts in the vernacular language',
  ],
}

export const CONTACT = {
  training: [
    'AI Agents with MCP and Open-Source Inference, AMD AI Academy, 28 May 2026',
    'Generative AI and Large Language Models in Education, six-day international FDP, K.L.N. College of Engineering, 11-16 May 2026',
    'CEEE Program in Computer Science and IT (Data Science and AI/ML), Infosys Foundation and INAE, IIT Madras Regional Centre, May-Dec 2025',
    'Cryptography and Cyber Security FDP, PSNA College of Engineering and Technology, 22-28 May 2023',
    'Cloud Infrastructure (AWS), one-week national FDP with AICTE, 21-25 August 2023',
  ],
  service:
    'Invited reviewer for Interactions (Springer Nature); conference reviewer for ICFICT 2026, RATE 2026 and an IEEE conference on intelligent computing; question paper setter, CSI College of Engineering, Ooty (November-December 2026).',
  skills: [
    ['Languages and frameworks', 'Python, C, C++, C#.NET, Angular, Node.js'],
    ['Databases', 'Oracle SQL, SQL Server, PostgreSQL'],
    ['Tools and deployment', 'Docker, Git and GitHub, AWS, PyCharm, Visual Studio, VS Code'],
    ['AI tools', 'Claude Code, Claude Cowork, AI agents with MCP and open-source inference'],
    ['Research areas', 'Post-quantum cryptography, quantum computing, medical AI, cloud and distributed systems'],
    ['Memberships', 'Life Member, ISTE (since 2015); IFERP'],
    ['Languages', 'Tamil, English, Hindi (read, write); Telugu (speak)'],
  ],
}
