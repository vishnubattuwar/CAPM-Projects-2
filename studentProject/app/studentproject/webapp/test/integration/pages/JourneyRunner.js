sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"ns/studentproject/test/integration/pages/StudentsList",
	"ns/studentproject/test/integration/pages/StudentsObjectPage",
	"ns/studentproject/test/integration/pages/FeeStageObjectPage"
], function (JourneyRunner, StudentsList, StudentsObjectPage, FeeStageObjectPage) {
    'use strict';

    var runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('ns/studentproject') + '/index.html',
        pages: {
			onTheStudentsList: StudentsList,
			onTheStudentsObjectPage: StudentsObjectPage,
			onTheFeeStageObjectPage: FeeStageObjectPage
        },
        async: true
    });

    return runner;
});

