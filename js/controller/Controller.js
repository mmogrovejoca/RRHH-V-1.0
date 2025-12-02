export default class Controller {
    constructor(model, view) {
        this.model = model;
        this.view = view;
    }

    init() {
        this.setupListeners();
        this.refresh();
    }

    refresh() {
        // Filter logic can be applied here if we want, but usually refresh() shows all or current view state.
        // For simplicity, we get all data. The Filter dropdown listener handles filtering.
        const stats = this.model.getStats();
        const evaluations = this.model.state.evaluations.sort((a,b) => b.percentage - a.percentage);

        this.view.renderKPIs(stats);
        this.view.renderProfiles(this.model.state.profiles);
        this.view.renderCandidates(this.model.state.candidates); // Default: show all
        this.view.renderInterviews(this.model.state.interviews);

        this.renderRankingTable(evaluations);
        this.view.renderCharts(evaluations, stats);

        this.populateSelects();
    }

    populateSelects() {
        const candSelect = document.getElementById('evalCandidateSelect');
        const profSelect = document.getElementById('evalProfileSelect');
        const intCandSelect = document.getElementById('interviewCandidateSelect');

        const cands = this.model.state.candidates;
        const profs = this.model.state.profiles;

        const makeOpts = (list) => list.map(i => `<option value="${i.id}">${i.name}</option>`).join('');

        candSelect.innerHTML = '<option value="">-- Seleccionar --</option>' + makeOpts(cands);
        profSelect.innerHTML = '<option value="">-- Seleccionar --</option>' + makeOpts(profs);
        intCandSelect.innerHTML = makeOpts(cands);
    }

    renderRankingTable(evaluations) {
        const tbody = document.getElementById('rankingTableBody');
        tbody.innerHTML = '';

        if (evaluations.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Sin evaluaciones.</td></tr>';
            return;
        }

        evaluations.forEach((ev, idx) => {
            const color = ev.isApproved ? 'success' : 'danger';
            const row = `
                <tr>
                    <td>${idx + 1}</td>
                    <td class="fw-bold">${ev.candidateName}</td>
                    <td>${ev.profileName}</td>
                    <td><span class="badge bg-${color}">${ev.percentage}%</span></td>
                    <td>${ev.isApproved ? 'Apto' : 'No Apto'}</td>
                </tr>`;
            tbody.insertAdjacentHTML('beforeend', row);
        });
    }

    setupListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(l => {
            l.addEventListener('click', (e) => {
                e.preventDefault();
                this.view.showSection(e.currentTarget.dataset.target);
            });
        });

        // Search
        const searchInput = document.getElementById('candidateSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value;
                const results = this.model.searchCandidates(query);
                this.view.renderCandidates(results);
            });
        }

        // Filter
        const filterSelect = document.getElementById('candidateFilter');
        if (filterSelect) {
            filterSelect.addEventListener('change', (e) => {
                const status = e.target.value;
                let results;
                if(status === 'All') {
                    results = this.model.state.candidates;
                } else {
                    results = this.model.state.candidates.filter(c => c.status === status);
                }
                this.view.renderCandidates(results);
            });
        }

        // --- Forms ---

        // Profile
        document.getElementById('btnAddSkillRow').onclick = () => {
            const container = document.getElementById('skillsContainer');
            const clone = container.firstElementChild.cloneNode(true);
            clone.querySelector('input').value = '';
            const btnDel = clone.querySelector('.btn-remove-skill');
            btnDel.disabled = false;
            btnDel.onclick = (e) => e.target.closest('.skill-entry').remove();
            container.appendChild(clone);
        };

        document.getElementById('addProfileForm').onsubmit = (e) => {
            e.preventDefault();
            const name = document.getElementById('profileName').value;
            const dept = document.getElementById('profileDept').value;
            const skills = [];
            document.querySelectorAll('.skill-entry').forEach(row => {
                const sName = row.querySelector('.skill-name').value;
                const sWeight = row.querySelector('.skill-weight').value;
                if(sName) skills.push({ name: sName, weight: sWeight });
            });

            try {
                this.model.addProfile({ name, department: dept, skills });
                this.view.showAlert('Perfil Creado', 'Listo para usar.');
                bootstrap.Modal.getInstance(document.getElementById('addProfileModal')).hide();
                e.target.reset();
                this.refresh();
            } catch(err) { this.view.showError(err.message); }
        };

        // Candidate
        document.getElementById('addCandidateForm').onsubmit = (e) => {
            e.preventDefault();
            const formData = Object.fromEntries(new FormData(e.target));
            try {
                this.model.addCandidate(formData);
                this.view.showAlert('Candidato Agregado', '');
                bootstrap.Modal.getInstance(document.getElementById('addCandidateModal')).hide();
                e.target.reset();
                this.refresh();
            } catch(err) { this.view.showError(err.message); }
        };

        // Interview
        document.getElementById('addInterviewForm').onsubmit = (e) => {
            e.preventDefault();
            const formData = Object.fromEntries(new FormData(e.target));
            try {
                this.model.addInterview(formData);
                this.view.showAlert('Entrevista Agendada', '');
                bootstrap.Modal.getInstance(document.getElementById('addInterviewModal')).hide();
                e.target.reset();
                this.refresh();
            } catch(err) { this.view.showError(err.message); }
        };

        // Evaluation
        document.getElementById('btnStartEvaluation').onclick = () => {
            const pid = document.getElementById('evalProfileSelect').value;
            const cid = document.getElementById('evalCandidateSelect').value;
            if(!pid || !cid) return this.view.showError('Seleccione ambos campos.');

            const profile = this.model.state.profiles.find(p => p.id === pid);
            this.view.renderEvaluationForm(profile);
        };

        document.getElementById('evaluationForm').onsubmit = (e) => {
            e.preventDefault();
            const cid = document.getElementById('evalCandidateSelect').value;
            const pid = document.getElementById('evalProfileSelect').value;
            const feedback = document.getElementById('evalFeedback').value;

            const scores = {};
            document.querySelectorAll('.skill-range').forEach(i => {
                scores[i.dataset.skill] = parseInt(i.value);
            });

            try {
                const res = this.model.addEvaluation({
                    candidateId: cid,
                    profileId: pid,
                    skillScores: scores,
                    feedback
                });
                this.view.showAlert('Evaluación Completada', `Score: ${res.percentage}%`);
                e.target.reset();
                document.getElementById('evaluationForm').classList.add('d-none');
                this.view.showSection('dashboard');
                this.refresh();
            } catch(err) { this.view.showError(err.message); }
        };

        // Global Clicks (Deletes & Status)
        document.body.addEventListener('click', (e) => {
            // Delete Profile
            if(e.target.closest('.btn-delete-profile')) {
                const id = e.target.closest('.btn-delete-profile').dataset.id;
                if(confirm('¿Eliminar perfil?')) {
                    this.model.deleteProfile(id);
                    this.refresh();
                }
            }
            // Delete Candidate
            if(e.target.closest('.btn-delete-candidate')) {
                const id = e.target.closest('.btn-delete-candidate').dataset.id;
                if(confirm('¿Eliminar candidato y sus datos?')) {
                    this.model.deleteCandidate(id);
                    this.refresh();
                }
            }
            // Delete Interview
            if(e.target.closest('.btn-delete-interview')) {
                const id = e.target.closest('.btn-delete-interview').dataset.id;
                if(confirm('¿Cancelar entrevista?')) {
                    this.model.deleteInterview(id);
                    this.refresh();
                }
            }
            // Change Status
            if(e.target.classList.contains('status-change')) {
                e.preventDefault();
                const id = e.target.dataset.id;
                const status = e.target.dataset.status;
                this.model.updateCandidateStatus(id, status);
                this.refresh();
            }
        });

        // Settings
        document.getElementById('settingsForm').onsubmit = (e) => {
            e.preventDefault();
            this.model.state.settings.passingThreshold = document.getElementById('passingThreshold').value;
            this.model.saveToStorage();
            this.view.showAlert('Guardado', '');
            this.refresh();
        };

        document.getElementById('btnResetAll').onclick = () => {
            if(confirm('¿Borrar TODO? Esta acción no se puede deshacer.')) {
                this.model.reset();
            }
        };

        // Backup logic
        document.getElementById('btnBackup').onclick = () => {
            const data = this.model.exportData();
            const blob = new Blob([data], {type: 'application/json'});
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = 'backup.json'; a.click();
        };

        document.getElementById('btnRestore').onclick = () => {
            const file = document.getElementById('jsonUpload').files[0];
            if(!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    this.model.importData(e.target.result);
                    this.view.showAlert('Restaurado', '');
                    this.refresh();
                } catch(err) { this.view.showError(err.message); }
            }
            reader.readAsText(file);
        };
    }
}
