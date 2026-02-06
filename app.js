// URL base de la API
const API_URL = 'https://www.dnd5eapi.co/api/monsters';

// Función asíncrona para buscar datos
async function cargarMonstruo(indexName) {
    const cardTitle = document.getElementById('monster-name');
    cardTitle.textContent = "Invocando...";

    try {
        // 1. Pedimos los datos a la API (GET)
        const response = await fetch(`${API_URL}/${indexName}`);
        
        // 2. Convertimos la respuesta cruda a JSON entendible
        const data = await response.json();

        // 3. Mostramos los datos en consola (para debuggear)
        console.log("Datos recibidos:", data);

        // 4. Actualizamos el HTML (DOM)
        document.getElementById('monster-name').textContent = data.name;
        document.getElementById('monster-type').textContent = data.size + ' ' + data.type;
        document.getElementById('monster-hp').textContent = data.hit_points;
        document.getElementById('monster-ac').textContent = data.armor_class[0].value;

    } catch (error) {
        console.error("Error invocando al monstruo:", error);
        cardTitle.textContent = "Error de invocación";
    }
}

// Cargar un monstruo por defecto al iniciar
cargarMonstruo('adult-black-dragon');

