export default class Model {
    constructor() {
        this.dbName = 'globalTalentDB_v2';
        this.state = {
            candidates: [],
            profiles: [],
            evaluations: [],
            interviews: [],
            settings: {
                passingThreshold: 70
            }
        };
        this.loadFromStorage();
    }

    // Persistencia
    loadFromStorage() {
        const stored = localStorage.getItem(this.dbName);
        if (stored) {
            const data = JSON.parse(stored);
            this.state = { ...this.state, ...data };
            if (!this.state.interviews) this.state.interviews = [];
        }
    }

    saveToStorage() {
        localStorage.setItem(this.dbName, JSON.stringify(this.state));
    }

    reset() {
        localStorage.removeItem(this.dbName);
        location.reload();
    }

    // --- Profiles ---
    addProfile(data) {
        if (this.state.profiles.some(p => p.name.toLowerCase() === data.name.toLowerCase())) {
            throw new Error('Nombre de perfil duplicado.');
        }
        const newProfile = {
            id: crypto.randomUUID(),
            ...data,
            createdAt: new Date().toISOString()
        };
        this.state.profiles.push(newProfile);
        this.saveToStorage();
        return newProfile;
    }

    deleteProfile(id) {
        this.state.profiles = this.state.profiles.filter(p => p.id !== id);
        this.saveToStorage();
    }

    // --- Candidates ---
    addCandidate(data) {
        if (this.state.candidates.some(c => c.email === data.email)) {
            throw new Error('Email ya registrado.');
        }
        const newCandidate = {
            id: crypto.randomUUID(),
            ...data,
            status: 'New',
            createdAt: new Date().toISOString()
        };
        this.state.candidates.push(newCandidate);
        this.saveToStorage();
        return newCandidate;
    }

    deleteCandidate(id) {
        this.state.candidates = this.state.candidates.filter(c => c.id !== id);
        this.state.evaluations = this.state.evaluations.filter(e => e.candidateId !== id);
        this.state.interviews = this.state.interviews.filter(i => i.candidateId !== id);
        this.saveToStorage();
    }

    updateCandidateStatus(id, newStatus) {
        const candidate = this.state.candidates.find(c => c.id === id);
        if (candidate) {
            candidate.status = newStatus;
            this.saveToStorage();
        }
    }

    searchCandidates(query) {
        if (!query) return this.state.candidates;
        const q = query.toLowerCase();
        return this.state.candidates.filter(c =>
            c.name.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            (c.location && c.location.toLowerCase().includes(q))
        );
    }

    // --- Interviews ---
    addInterview(data) {
        const candidate = this.state.candidates.find(c => c.id === data.candidateId);
        if (!candidate) throw new Error('Candidato no encontrado.');

        const newInterview = {
            id: crypto.randomUUID(),
            ...data,
            candidateName: candidate.name,
            completed: false
        };

        this.state.interviews.push(newInterview);
        if(candidate.status === 'New') {
            this.updateCandidateStatus(candidate.id, 'Interviewing');
        }

        this.saveToStorage();
        return newInterview;
    }

    deleteInterview(id) {
        this.state.interviews = this.state.interviews.filter(i => i.id !== id);
        this.saveToStorage();
    }

    // --- Evaluations ---
    addEvaluation(data) {
        const { candidateId, profileId, skillScores, feedback } = data;

        const profile = this.state.profiles.find(p => p.id === profileId);
        const candidate = this.state.candidates.find(c => c.id === candidateId);

        if (!profile || !candidate) throw new Error("Datos inválidos.");

        let totalWeight = 0;
        let weightedSum = 0;
        let maxPossibleScore = 0;

        const snapshotSkills = profile.skills.map(skill => {
            const score = skillScores[skill.name] || 0;
            const weight = parseInt(skill.weight);

            totalWeight += weight;
            weightedSum += (score * weight);
            maxPossibleScore += (10 * weight);

            return { name: skill.name, weight, score };
        });

        const finalPercentage = maxPossibleScore > 0 ? (weightedSum / maxPossibleScore) * 100 : 0;
        const isApproved = finalPercentage >= this.state.settings.passingThreshold;

        const newEvaluation = {
            id: crypto.randomUUID(),
            candidateId,
            candidateName: candidate.name,
            profileId,
            profileName: profile.name,
            date: new Date().toISOString(),
            snapshotSkills,
            feedback: feedback || '',
            percentage: parseFloat(finalPercentage.toFixed(2)),
            isApproved
        };

        this.state.evaluations = this.state.evaluations.filter(
            e => !(e.candidateId === candidateId && e.profileId === profileId)
        );

        this.state.evaluations.push(newEvaluation);
        this.updateCandidateStatus(candidateId, 'Evaluated');

        this.saveToStorage();
        return newEvaluation;
    }

    // Helpers
    getStats() {
        return {
            totalCandidates: this.state.candidates.length,
            hired: this.state.candidates.filter(c => c.status === 'Hired').length,
            pendingInterviews: this.state.interviews.filter(i => new Date(i.date + 'T' + i.time) >= new Date()).length,
            activeProfiles: this.state.profiles.length,
            statusCounts: this.state.candidates.reduce((acc, c) => {
                acc[c.status] = (acc[c.status] || 0) + 1;
                return acc;
            }, {})
        };
    }

    exportData() { return JSON.stringify(this.state, null, 2); }
    importData(json) {
        try {
            const data = JSON.parse(json);
            if(data.candidates && data.profiles) {
                this.state = data;
                this.saveToStorage();
            } else {
                throw new Error('Estructura JSON inválida');
            }
        } catch(e) { throw e; }
    }
}
