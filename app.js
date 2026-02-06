// 1. IMPORTAMOS FIREBASE DESDE LA NUBE
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase, ref, set, onValue, update } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

// 2. TU CONFIGURACIÓN (La que me pasaste)
const firebaseConfig = {
  apiKey: "AIzaSyAvyt1Jg_rjH4Je7DjMERDsHVJoDQv8pzI",
  authDomain: "dnd-battlesync.firebaseapp.com",
  databaseURL: "https://dnd-battlesync-default-rtdb.firebaseio.com",
  projectId: "dnd-battlesync",
  storageBucket: "dnd-battlesync.firebasestorage.app",
  messagingSenderId: "520118662127",
  appId: "1:520118662127:web:4c8678027a164563d5fc1a"
};

// 3. INICIALIZAR LA APP
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Referencia a la API de D&D
const DND_API_URL = 'https://www.dnd5eapi.co/api/monsters';

// --- FUNCIONES ---

// A. Buscar datos en la API de D&D y subirlos a Firebase
async function sincronizarNuevoMonstruo(indexName) {
    try {
        console.log(`Buscando ${indexName} en D&D API...`);
        const response = await fetch(`${DND_API_URL}/${indexName}`);
        const data = await response.json();

        // Guardamos el estado inicial en Firebase
        // Esto sobrescribe lo que haya en la base de datos
        set(ref(database, 'battle_session'), {
            name: data.name,
            hp: data.hit_points, // Vida actual
            max_hp: data.hit_points, // Vida máxima (para referencia)
            ac: data.armor_class[0]?.value || 10,
            type: data.type
        });
        
        console.log("Monstruo sincronizado en la nube.");

    } catch (error) {
        console.error("Error obteniendo monstruo:", error);
    }
}

// B. Escuchar cambios en tiempo real (Esto actualiza tu pantalla)
const battleRef = ref(database, 'battle_session');
onValue(battleRef, (snapshot) => {
    const data = snapshot.val();
    
    if (data) {
        // Actualizamos el DOM con los datos que vienen de la Nube
        document.getElementById('monster-name').textContent = data.name;
        document.getElementById('monster-hp').textContent = data.hp + " / " + data.max_hp;
        document.getElementById('monster-type').textContent = data.type;
        document.getElementById('monster-ac').textContent = data.ac;
    }
});

// C. Función de Ataque (Bajar vida)
function atacarMonstruo() {
    // Leemos la vida actual de la pantalla (o podríamos leerla de DB)
    // Para ser atómicos, usamos una transacción simple o lectura directa.
    // Aquí haremos un parche rápido: leeremos el último snapshot conocido.
    
    // Mejor práctica: usar runTransaction, pero usaremos update simple por ahora.
    // Nota: Como estamos dentro de un módulo, no podemos usar variables globales fácilmente,
    // así que leeremos el texto del DOM por simplicidad en este ejemplo educativo.
    
    const currentText = document.getElementById('monster-hp').textContent;
    const currentHp = parseInt(currentText.split('/')[0].trim());
    
    if (currentHp > 0) {
        const newHp = currentHp - 10; // Daño fijo de 10
        update(ref(database, 'battle_session'), {
            hp: newHp
        });
    }
}

// --- EVENT LISTENERS (Botones) ---
// Como es type="module", las funciones no son globales en el HTML.
// Debemos agregar los listeners con JS.

document.getElementById('btn-dragon').addEventListener('click', () => {
    sincronizarNuevoMonstruo('adult-black-dragon');
});

document.getElementById('btn-goblin').addEventListener('click', () => {
    sincronizarNuevoMonstruo('goblin');
});

document.getElementById('btn-attack').addEventListener('click', () => {
    atacarMonstruo();
});

// Cargar un monstruo por defecto si la base de datos está vacía
// (Opcional, por ahora dejamos que el usuario pulse un botón)
