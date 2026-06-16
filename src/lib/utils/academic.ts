export function getCurrentAcademicYear() {
	const now = new Date();
	const year = now.getFullYear();
	const month = now.getMonth() + 1; // 1-12

	// Academic year starts in September (9)
	if (month >= 9) {
		return `${year}/${year + 1}`;
	} else {
		return `${year - 1}/${year}`;
	}
}

export function getCurrentSemester() {
	const month = new Date().getMonth() + 1;
	// 1st semester: September - January (9-1)
	// 2nd semester: February - August (2-8)
	if (month >= 9 || month === 1) {
		return '1';
	} else {
		return '2';
	}
}
