const SECRET_CODE = "aristote";
let currentSubject = null;

// ضع هنا رابط Supabase الخاص بك
const SUPABASE_URL = "https://VOTRE_PROJECT.supabase.co";
const SUPABASE_KEY = "VOTRE_PUBLIC_ANON_KEY";

const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

function selectSubject(subject){
  currentSubject = subject;
  document.getElementById("subjectsSection").style.display = "none";
  document.getElementById("addExerciseBox").style.display = "block";
  loadExercises(subject);
}

function goBack(){
  document.getElementById("subjectsSection").style.display = "grid";
  document.getElementById("addExerciseBox").style.display = "none";
  document.getElementById("exerciseList").innerHTML = "<h2>اختر مادة لعرض التمارين</h2>";
}

async function loadExercises(subject){
  const container = document.getElementById("exerciseList");
  container.innerHTML = "<h2>" + subject + "</h2>";
  let { data: exercises, error } = await supabase
    .from('exercises')
    .select('*')
    .eq('subject', subject)
    .order('created_at', { ascending: true });

  if(exercises.length === 0){
    container.innerHTML += "<p>لا توجد تمارين بعد.</p>";
    return;
  }

  exercises.forEach(ex => {
    const div = document.createElement("div");
    div.className = "exercise";
    div.innerHTML = `<div>👨‍🏫 ${ex.teacher}</div><p>${ex.text}</p>`;
    if(ex.image_url){
      const img = document.createElement("img");
      img.src = ex.image_url;
      div.appendChild(img);
    }
    container.appendChild(div);
  });
}

async function addExercise(){
  const teacher = document.getElementById("teacherName").value.trim();
  const text = document.getElementById("exerciseText").value.trim();
  const code = document.getElementById("teacherCode").value.trim();
  const fileInput = document.getElementById("exerciseImage");

  if(code !== SECRET_CODE){ alert("⚠️ الكود غير صحيح!"); return; }
  if(!teacher || !text){ alert("المرجو ملء جميع الخانات."); return; }

  let image_url = '';
  if(fileInput.files && fileInput.files[0]){
    const file = fileInput.files[0];
    const { data, error } = await supabase.storage
      .from('images')
      .upload(`${Date.now()}_${file.name}`, file);
    if(error){ alert("خطأ في رفع الصورة"); return; }
    const { publicURL } = supabase.storage.from('images').getPublicUrl(data.path);
    image_url = publicURL;
  }

  await supabase.from('exercises').insert([{teacher, subject: currentSubject, text, image_url, created_at: new Date()}]);
  resetInputs();
  loadExercises(currentSubject);
}

function resetInputs(){
  document.getElementById("teacherName").value='';
  document.getElementById("exerciseText").value='';
  document.getElementById("exerciseImage").value='';
  document.getElementById("teacherCode").value='';
}
