export default class View {
    constructor() {
        this.radarChart = null;
        this.statusChart = null;
        this.statusColors = {
            'New': '#3498db',
            'Interviewing': '#f39c12',
            'Evaluated': '#9b59b6',
            'Hired': '#27ae60',
            'Rejected': '#e74c3c'
        };
    }

    showSection(id) {
        document.querySelectorAll('.section-container').forEach(s => s.classList.remove('active'));
        document.getElementById(id).classList.add('active');
        document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
        document.querySelector(`.nav-link[data-target="${id}"]`).classList.add('active');
    }

    showAlert(title, text, icon = 'success') {
        Swal.fire({ title, text, icon, timer: 2000, showConfirmButton: false });
    }

    showError(msg) {
        Swal.fire({ title: 'Error', text: msg, icon: 'error' });
    }

    // --- Render Components ---

    renderKPIs(stats) {
        document.getElementById('kpiCandidates').textContent = stats.totalCandidates;
        document.getElementById('kpiHired').textContent = stats.hired;
        document.getElementById('kpiInterviews').textContent = stats.pendingInterviews;
        document.getElementById('kpiProfiles').textContent = stats.activeProfiles;
    }

    renderProfiles(profiles) {
        const container = document.getElementById('profilesList');
        container.innerHTML = '';
        if(profiles.length === 0) {
            container.innerHTML = '<div class="col-12 text-center p-5 text-muted">No hay perfiles definidos.</div>';
            return;
        }

        profiles.forEach(p => {
            const skillsHtml = p.skills.map(s =>
                `<span class="badge bg-light text-dark border me-1">${s.name} <small class="text-muted">(${s.weight})</small></span>`
            ).join('');

            const card = `
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100">
                        <div class="card-header d-flex justify-content-between">
                            <span>${p.name}</span>
                            <button class="btn btn-sm btn-outline-danger btn-delete-profile" data-id="${p.id}"><i class="fas fa-trash"></i></button>
                        </div>
                        <div class="card-body">
                            <span class="badge bg-primary mb-3">${p.department || 'General'}</span>
                            <div class="small text-muted mb-2">Habilidades requeridas:</div>
                            <div>${skillsHtml}</div>
                        </div>
                    </div>
                </div>`;
            container.insertAdjacentHTML('beforeend', card);
        });
    }

    renderCandidates(candidates) {
        const container = document.getElementById('candidatesList');
        container.innerHTML = '';
        if(candidates.length === 0) {
            container.innerHTML = '<div class="col-12 text-center p-5 text-muted">No se encontraron candidatos.</div>';
            return;
        }

        candidates.forEach(c => {
            const initials = c.name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase();

            const card = `
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100">
                        <div class="card-body">
                            <div class="d-flex align-items-center mb-3">
                                <div class="avatar-circle">${initials}</div>
                                <div>
                                    <h5 class="card-title mb-0">${c.name}</h5>
                                    <small class="text-muted">${c.location || 'Ubicación desconocida'}</small>
                                </div>
                                <div class="ms-auto">
                                    <div class="dropdown">
                                        <button class="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">
                                            <i class="fas fa-ellipsis-v"></i>
                                        </button>
                                        <ul class="dropdown-menu">
                                            <li><a class="dropdown-item status-change" href="#" data-id="${c.id}" data-status="Hired">Marcar Contratado</a></li>
                                            <li><a class="dropdown-item status-change" href="#" data-id="${c.id}" data-status="Rejected">Marcar Rechazado</a></li>
                                            <li><hr class="dropdown-divider"></li>
                                            <li><a class="dropdown-item text-danger btn-delete-candidate" href="#" data-id="${c.id}">Eliminar</a></li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div class="mb-3">
                                <span class="badge status-badge" style="background-color: ${this.statusColors[c.status] || '#999'}">${c.status}</span>
                                ${c.experience ? `<span class="badge bg-light text-dark border ms-1">${c.experience} años exp</span>` : ''}
                            </div>

                            <ul class="list-unstyled small text-muted">
                                <li class="mb-1"><i class="fas fa-envelope w-25"></i> ${c.email}</li>
                                ${c.phone ? `<li class="mb-1"><i class="fas fa-phone w-25"></i> ${c.phone}</li>` : ''}
                                ${c.salary ? `<li class="mb-1"><i class="fas fa-dollar-sign w-25"></i> ${c.salary}</li>` : ''}
                            </ul>

                            <div class="d-grid mt-3">
                                <a href="${c.url}" target="_blank" class="btn btn-sm btn-outline-primary"><i class="fas fa-external-link-alt me-2"></i>Ver Perfil</a>
                            </div>
                        </div>
                    </div>
                </div>`;
            container.insertAdjacentHTML('beforeend', card);
        });
    }

    renderInterviews(interviews) {
        const container = document.getElementById('interviewsList');
        container.innerHTML = '';

        const sorted = [...interviews].sort((a,b) => new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time));

        if(sorted.length === 0) {
            container.innerHTML = '<div class="col-12 text-center p-5 text-muted">No hay entrevistas agendadas.</div>';
            return;
        }

        sorted.forEach(i => {
            const dateObj = new Date(i.date + 'T' + i.time);
            const isPast = dateObj < new Date();
            const cardClass = isPast ? 'opacity-75 bg-light' : 'bg-white';

            const html = `
                <div class="col-md-6 mb-3">
                    <div class="card interview-card ${cardClass} h-100">
                        <div class="card-body">
                            <div class="d-flex justify-content-between">
                                <h6 class="fw-bold text-primary">${i.candidateName}</h6>
                                <small class="${isPast ? 'text-danger' : 'text-success'} fw-bold">
                                    ${isPast ? 'Finalizada' : 'Pendiente'}
                                </small>
                            </div>
                            <div class="text-muted small mb-2">
                                <i class="fas fa-calendar me-2"></i>${new Date(i.date).toLocaleDateString()}
                                <i class="fas fa-clock ms-2 me-2"></i>${i.time}
                            </div>
                            <div class="mb-2">
                                <span class="badge bg-info text-dark">${i.type}</span>
                            </div>
                            <p class="small text-muted fst-italic mb-0">"${i.notes || 'Sin notas'}"</p>
                            <div class="text-end mt-2">
                                <button class="btn btn-sm btn-link text-danger p-0 btn-delete-interview" data-id="${i.id}">Cancelar</button>
                            </div>
                        </div>
                    </div>
                </div>`;
            container.insertAdjacentHTML('beforeend', html);
        });
    }

    renderCharts(evaluations, stats) {
        // 1. Radar Chart
        const ctxRadar = document.getElementById('radarChart').getContext('2d');
        if(this.radarChart) this.radarChart.destroy();

        const topEval = evaluations.length > 0 ? evaluations[0] : null;

        const radarData = topEval ? {
            labels: topEval.snapshotSkills.map(s => s.name),
            datasets: [{
                label: topEval.candidateName,
                data: topEval.snapshotSkills.map(s => s.score),
                backgroundColor: 'rgba(52, 152, 219, 0.2)',
                borderColor: '#3498db',
                pointBackgroundColor: '#2c3e50'
            }]
        } : { labels: [], datasets: [] };

        this.radarChart = new Chart(ctxRadar, {
            type: 'radar',
            data: radarData,
            options: { scales: { r: { beginAtZero: true, max: 10 } } }
        });

        // 2. Status Pie Chart
        const ctxStatus = document.getElementById('statusChart').getContext('2d');
        if(this.statusChart) this.statusChart.destroy();

        const statusLabels = Object.keys(this.statusColors);
        const statusData = statusLabels.map(k => stats.statusCounts[k] || 0);

        this.statusChart = new Chart(ctxStatus, {
            type: 'doughnut',
            data: {
                labels: statusLabels,
                datasets: [{
                    data: statusData,
                    backgroundColor: Object.values(this.statusColors)
                }]
            },
            options: {
                cutout: '60%',
                plugins: { legend: { position: 'right', labels: { boxWidth: 10 } } }
            }
        });
    }

    renderEvaluationForm(profile) {
        const container = document.getElementById('evaluationSkillsContainer');
        container.innerHTML = '';

        profile.skills.forEach((skill, idx) => {
            const html = `
                <div class="mb-4">
                    <div class="d-flex justify-content-between mb-1">
                        <label class="fw-bold">${skill.name}</label>
                        <span class="badge bg-light text-dark border">Peso: ${skill.weight}</span>
                    </div>
                    <input type="range" class="form-range skill-range"
                        min="1" max="10" step="1" value="5"
                        data-skill="${skill.name}"
                        oninput="this.nextElementSibling.value = this.value">
                    <output class="fw-bold text-primary">5</output> <span class="text-muted">/ 10</span>
                </div>`;
            container.insertAdjacentHTML('beforeend', html);
        });

        document.getElementById('evaluationForm').classList.remove('d-none');
        document.getElementById('evalDivider').classList.remove('d-none');
    }
}
