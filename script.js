// A SENHA MESTRA PARA ACESSO TOTAL
const MASTER_PASSWORD = "010203"; 

// NOVO NÚMERO DE SUPORTE PARA RODRIGGO NASCIMENTO
const SUPPORT_PHONE = "557192160329"; 

document.addEventListener('DOMContentLoaded', (event) => {
    showSection('select-tattooer');
});

const TATTOOER_PHONES = {
    RLapis: "557181739052", 
    Redgrave: "557181558642"
};

const STUDIO_SCHEDULES = {
    RLapis: [ "16/Dez (Ter) - 14:00", "18/Dez (Qui) - 09:00" ],
    Redgrave: [ "17/Dez (Qua) - 10:00", "17/Dez (Qua) - 16:00" ]
};

window.showSection = function(sectionId) {
    document.querySelectorAll('.app-screen').forEach(screen => {
        screen.classList.remove('active-screen');
        screen.classList.add('hidden-screen'); 
    });
    const targetScreen = document.getElementById(sectionId);
    if (targetScreen) {
        targetScreen.classList.remove('hidden-screen');
        targetScreen.classList.add('active-screen');
    }
    window.scrollTo(0, 0); 
}

window.selectTattooer = function(tattooerKey) {
    const selectElement = document.getElementById('availableTime');
    selectElement.innerHTML = '<option value="">Selecione um horário...</option>';
    const schedules = STUDIO_SCHEDULES[tattooerKey];
    schedules.forEach(timeSlot => {
        const option = document.createElement('option');
        option.value = timeSlot;
        option.textContent = timeSlot;
        selectElement.appendChild(option);
    });
    const tattooerName = tattooerKey === 'RLapis' ? 'R-Lápis Tattoo (Renato)' : 'Redgrave Tattoo (Elisio)';
    document.getElementById('selectedTattooerName').value = tattooerKey;
    document.getElementById('agendarTitle').textContent = `Contato com ${tattooerName}`;
    showSection('agendar');
}

window.toggleScheduleFields = function() {
    const contactType = document.getElementById('contactType').value;
    const scheduleField = document.getElementById('scheduleField');
    const paymentField = document.getElementById('paymentField');
    if (contactType === 'agendar') {
        scheduleField.classList.remove('hidden-field');
        paymentField.classList.remove('hidden-field');
    } else {
        scheduleField.classList.add('hidden-field');
        paymentField.classList.add('hidden-field');
    }
}

window.submitContactForm = async function() {
    const fullName = document.getElementById('fullName').value.trim();
    const phoneDDD = document.getElementById('phoneDDD').value.trim();
    const contactType = document.getElementById('contactType').value;
    const details = document.getElementById('details').value.trim();
    const selectedTattooerKey = document.getElementById('selectedTattooerName').value;
    const photoInput = document.getElementById('photoUpload');
    
    const photosBase64 = [];
    if (photoInput.files.length > 5) { alert("Por favor, selecione no máximo 5 fotos."); return; }
    if (photoInput.files.length > 0) {
        for (const file of photoInput.files) { photosBase64.push(await fileToBase64(file)); }
    }
    if (!fullName || !phoneDDD || !details) { alert("Por favor, preencha seu nome, telefone e detalhes da tattoo."); return; }

    const newAppointment = { id: Date.now(), fullName, phoneDDD, contactType, details, selectedTattooerKey, photos: photosBase64 };
    const appointments = getAppointments(); appointments.push(newAppointment); saveAppointments(appointments);
    const adminPhoneNumber = TATTOOER_PHONES[selectedTattooerKey]; 
    let message = `*Nova Solicitação [RLapis & Redgrave]:*\nArtista: ${selectedTattooerKey}\nCliente: ${fullName}\nTelefone: ${phoneDDD}\nTipo: ${contactType === 'agendar' ? 'Agendamento' : 'Orçamento'}\nDetalhes/Ideia: ${details}`;

    if (contactType === 'agendar') {
        const timeSlot = document.getElementById('availableTime').value; const paymentMethod = document.getElementById('paymentMethod').value;
        if (!timeSlot) { alert("Por favor, selecione um horário disponível."); return; }
        message += `\n*Horário Agendado:* ${timeSlot}`; message += `\n*Forma Pgto:* ${paymentMethod}`;
    }
    if(photosBase64.length > 0) { message += `\n*FOTOS:* Anexadas (${photosBase64.length} fotos). Ver no Painel Admin.`; }

    const whatsappUrl = `api.whatsapp.com{adminPhoneNumber}&text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    alert(`Sua solicitação foi salva! A notificação foi enviada. As fotos estão disponíveis no Painel Administrativo.`);
    
    document.getElementById('fullName').value = ''; document.getElementById('phoneDDD').value = '';
    document.getElementById('details').value = ''; document.getElementById('contactType').value = 'orcamento';
    document.getElementById('photoUpload').value = '';
    toggleScheduleFields(); showSection('select-tattooer'); 
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => { const reader = new FileReader(); reader.readAsDataURL(file); reader.onload = () => resolve(reader.result); reader.onerror = error => reject(error); });
}

function getAppointments() { const appointments = localStorage.getItem('tattooAppointments'); return appointments ? JSON.parse(appointments) : []; }
function saveAppointments(appointments) { localStorage.setItem('tattooAppointments', JSON.stringify(appointments)); }
function loadAppointmentsForAdmin() {
    const adminList = document.getElementById('adminList'); adminList.innerHTML = '';
    const appointments = getAppointments();
    appointments.forEach(appointment => {
        const li = document.createElement('li'); li.classList.add('admin-item');
        let photoHtml = '';
        if (appointment.photos && appointment.photos.length > 0) {
            appointment.photos.forEach(photoBase64 => {
                photoHtml += `<img src="${photoBase64}" class="admin-photo-preview" onclick="downloadPhoto('${photoBase64}')" title="Clique para visualizar/baixar">`;
            });
        }
        li.innerHTML = `
            <div><strong>${appointment.fullName}</strong> 
                <p>Artista: ${appointment.selectedTattooerKey} | Tipo: ${appointment.contactType}</p>
                <p>Tel: ${appointment.phoneDDD}</p>
                <p>Detalhes: ${appointment.details.substring(0, 50)}...</p>
                ${photoHtml}
            </div>
            <button onclick="deleteAppointment(${appointment.id})">Excluir</button>
        `; adminList.appendChild(li);
    });
}
window.downloadPhoto = function(base64data) {
    const newWindow = window.open();
    newWindow.document.body.innerHTML = `<img src="${base64data}" style="max-width:100%; max-height:100vh;">`;
    newWindow.document.title = "Visualização de Foto do Cliente";
    alert("Você pode salvar a imagem clicando com o botão direito e selecionando 'Salvar imagem como...'");
}
window.deleteAppointment = function(id) {
    if (confirm("Excluir este agendamento/orçamento?")) {
        let appointments = getAppointments();
        appointments = appointments.filter(appointment => appointment.id !== id);
        saveAppointments(appointments); loadAppointmentsForAdmin();
    }
}

// Lógica de autenticação para o Painel de Suporte
window.authenticateSupport = function() {
    const enteredPassword = document.getElementById('masterPassword').value;
    if (enteredPassword === MASTER_PASSWORD) {
        document.getElementById('authArea').classList.add('hidden-field');
        document.getElementById('supportConfig').classList.remove('hidden-field');
        alert("Acesso total concedido.");
    } else {
        alert("Senha incorreta. Acesso negado.");
        document.getElementById('masterPassword').value = '';
    }
}

// NOVA FUNÇÃO: Enviar Relatório de Erro para o Suporte
window.sendSupportReport = async function() {
    const screenshotInput = document.getElementById('errorScreenshot');
    if (screenshotInput.files.length === 0) {
        alert("Por favor, anexe uma captura de tela do erro.");
        return;
    }

    const file = screenshotInput.files[0];
    const base64Screenshot = await fileToBase64(file);

    const supportReports = JSON.parse(localStorage.getItem('supportReports')) || [];
    supportReports.push({ id: Date.now(), screenshot: base64Screenshot, message: "Relatório de erro enviado." });
    localStorage.setItem('supportReports', JSON.stringify(supportReports));

    const message = `*NOVO ERRO NA TELA!* Uma captura de tela foi enviada para o Painel Admin. Por favor, verifique.`;
    const whatsappUrl = `api.whatsapp.com{SUPPORT_PHONE}&text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
    alert("Relatório de erro enviado para Rodriggo Nascimento via WhatsApp.");
    screenshotInput.value = '';
    showSection('select-tattooer');
}
