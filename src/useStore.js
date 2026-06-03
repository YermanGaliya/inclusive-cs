import { useState, useEffect, useCallback } from 'react';

const INITIAL_DATA = {
  assessments: [
    { id: 1, service: 'Scratch 3.0', category: 'Бағдарламалау ортасы', date: '2024-05-20', group: '11-А', scores: { perceivable: 4, operable: 4, pedagogical: 5, udl1: 4, udl3: 3 }, recommendation: 'Қолдануға ұсынылады', note: 'Визуалды блок интерфейс балаларға өте ыңғайлы' },
    { id: 2, service: 'Khan Academy', category: 'Оқыту платформасы', date: '2024-05-15', group: '11-А', scores: { perceivable: 4, operable: 3, pedagogical: 4, udl1: 5, udl3: 4 }, recommendation: 'Қолдануға ұсынылады', note: '' },
    { id: 3, service: 'Code.org', category: 'Бағдарламалау ортасы', date: '2024-05-10', group: '11-Б', scores: { perceivable: 3, operable: 3, pedagogical: 3, udl1: 3, udl3: 3 }, recommendation: 'Шартпен ұсынылады', note: 'Аудио субтитр жетіспейді' },
    { id: 4, service: 'Replit', category: 'IDE', date: '2024-05-05', group: '11-А', scores: { perceivable: 2, operable: 2, pedagogical: 3, udl1: 2, udl3: 2 }, recommendation: 'Ұсынылмайды', note: 'ЕБҚ оқушыларға қиын' }
  ],
  students: [
    { id: 1, name: 'Аружан Нұрлан', group: '11-А', special: false, notes: '' },
    { id: 2, name: 'Дәурен Мұхамед', group: '11-А', special: true, type: 'Есту қиындығы', notes: '' },
    { id: 3, name: 'Зарина Ахмет', group: '11-А', special: true, type: 'Көру қиындығы', notes: '' },
    { id: 4, name: 'Серік Байжан', group: '11-Б', special: false, notes: '' },
    { id: 5, name: 'Мадина Қасым', group: '11-Б', special: true, type: 'Моторика қиындығы', notes: '' }
  ]
};

export function useStore() {
  const [data, setData] = useState(INITIAL_DATA);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function init() {
      if (window.electronAPI) {
        const saved = await window.electronAPI.loadData();
        if (saved && saved.assessments && saved.assessments.length > 0) {
          setData(saved);
        }
      }
      setLoaded(true);
    }
    init();
  }, []);

  const persist = useCallback(async (newData) => {
    setData(newData);
    if (window.electronAPI) {
      await window.electronAPI.saveData(newData);
    }
  }, []);

  const addAssessment = useCallback((assessment) => {
    const newData = {
      ...data,
      assessments: [...data.assessments, { ...assessment, id: Date.now() }]
    };
    persist(newData);
  }, [data, persist]);

  const addStudent = useCallback((student) => {
    const newData = {
      ...data,
      students: [...data.students, { ...student, id: Date.now() }]
    };
    persist(newData);
  }, [data, persist]);

  return { data, loaded, addAssessment, addStudent };
}
