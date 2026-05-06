import { collection, getDocs, deleteDoc, doc, query, orderBy, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

export async function runAutoMigration() {
  const version = '10.0';
  const lastVersion = localStorage.getItem('skilltour_dist_version');
  
  if (lastVersion === version) return;

  console.log("Skilltour: Redistributing curriculum to 1-2-2 pattern...");
  
  try {
    const coursesSnap = await getDocs(collection(db, 'courses'));
    
    for (const courseDoc of coursesSnap.docs) {
      const lessonsRef = collection(db, `courses/${courseDoc.id}/lessons`);
      const lessonsSnap = await getDocs(lessonsRef);
      
      const lessons = lessonsSnap.docs.map(d => ({ id: d.id, ...d.data() } as any))
        .sort((a, b) => a.order - b.order);

      // We want to keep 5 lessons and redistribute them: 1 easy, 2 intermediate, 2 difficult
      const lessonsToKeep = lessons.slice(0, 5);
      const lessonsToDelete = lessons.slice(5);

      // Update distribution for the 5 we keep
      for (let i = 0; i < lessonsToKeep.length; i++) {
        let level = 'easy';
        let order = i + 1;

        if (i === 0) level = 'easy';
        else if (i === 1 || i === 2) level = 'intermediate';
        else level = 'difficult';

        await updateDoc(doc(db, `courses/${courseDoc.id}/lessons`, lessonsToKeep[i].id), {
          level,
          order
        });
      }

      // Delete any extra
      for (const lesson of lessonsToDelete) {
        await deleteDoc(doc(db, `courses/${courseDoc.id}/lessons`, lesson.id));
      }
    }
    
    localStorage.setItem('skilltour_dist_version', version);
    console.log("Skilltour: Curriculum redistributed successfully.");
  } catch (err) {
    console.error("Skilltour: Redistribution failed:", err);
  }
}
