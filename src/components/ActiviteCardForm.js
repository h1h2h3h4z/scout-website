import React, { useState } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Card,
  Table,
  Image,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import { useEffect } from "react";
import logo from "../images/risala.jpg"; // Placeholder logo
import "../css/ActivityCardForm.css"; // For RTL and custom styles
import { useDispatch, useSelector } from "react-redux";
import { AddActivityCard } from "../rtk/slices/ActivitieSlices";
import { getLeaders } from "../rtk/slices/MemberSlice";
import {
  Document,
  Packer,
  Paragraph,
  Table as DocxTable,
  TableRow,
  TableCell,
  Media,
  BorderStyle,
  AlignmentType,
  WidthType,
  TextRun,
} from "docx";
import { saveAs } from "file-saver";
import Alert from "react-bootstrap/Alert";
function TechnicalCardForm() {
  // State for form data
  const [formData, setFormData] = useState({
    activityTitle: "",
    aspect: "",
    field: "",
    objective: "",
    indicator: "",
    activityType: "",
    activityLeader: "",
    slogan: "",
    targetGroup: "",
    participantsCount: "",
    location: "",
    activityDatetime: "",
    timeAndDuration: "",
  });
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const Activities = useSelector((state) => state.activity);
  const { leaders } = useSelector((state) => state.members);
  const isLeader = user?.role === "leader";
  const leadersOption = leaders.map((leader) => {
    return <option key={leader.id} value={leader.id}>{leader.name}</option>;
  });

  const [successMessage, setSuccessMessage] = useState(false);
  const [Err, setErr] = useState(false);
  // State for dynamic tables
  const [programRows, setProgramRows] = useState([
    { timingfrom: "", timingto: "", content: "", technique: "" },
    { timingfrom: "", timingto: "", content: "", technique: "" },
  ]);

  const [equipmentRows, setEquipmentRows] = useState([
    { equipmentType: "", quantity: "", estimatedCost: "" },
    { equipmentType: "", quantity: "", estimatedCost: "" },
  ]);

  const [fundingRows, setFundingRows] = useState([
    { fundingSource: "", fundingValue: "" },
    { fundingSource: "", fundingValue: "" },
  ]);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;


    // Check if the field is meant to be a number
    if (name === "participantsCount") {
      setFormData((prev) => ({
        ...prev,
        [name]: value === "" ? "" : parseInt(value, 10), // keep "" if empty for controlled input
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  // Handle program table row changes
  const handleProgramRowChange = (index, field, value) => {
    const updatedRows = [...programRows];
    updatedRows[index][field] = value;
    setProgramRows(updatedRows);
  };

  // Handle equipment table row changes
  const handleEquipmentRowChange = (index, field, value) => {
    const updatedRows = [...equipmentRows];
    updatedRows[index][field] = value;
    setEquipmentRows(updatedRows);
  };

  // Handle funding table row changes
  const handleFundingRowChange = (index, field, value) => {
    const updatedRows = [...fundingRows];
    updatedRows[index][field] = value;
    setFundingRows(updatedRows);
  };

  // Add new row to program table
  const addProgramRow = () => {
    setProgramRows([
      ...programRows,
      { timingfrom: "", timingto: "", content: "", technique: "" },
    ]);
  };

  // Add new row to equipment table
  const addEquipmentRow = () => {
    setEquipmentRows([
      ...equipmentRows,
      { equipmentType: "", quantity: "", estimatedCost: "" },
    ]);
  };

  // Add new row to funding table
  const addFundingRow = () => {
    setFundingRows([...fundingRows, { fundingSource: "", fundingValue: "" }]);
  };

  // Helper function to check if a row is empty
  const isRowEmpty = (row) => {
    return Object.values(row).every((value) => value === "");
  };

  // Helper function to filter out empty rows
  const filterEmptyRows = (rows) => {
    return rows.filter((row) => !isRowEmpty(row));
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    // Filter out empty rows from each table
    const filteredProgramRows = filterEmptyRows(programRows);
    const filteredEquipmentRows = filterEmptyRows(equipmentRows);
    const filteredFundingRows = filterEmptyRows(fundingRows);

    // Combine all form data with filtered rows
    const completeFormData = {
      ...formData,
      programDetails: filteredProgramRows,
      equipment: filteredEquipmentRows,
      funding: filteredFundingRows,
    };
    if (
      completeFormData.programDetails.length === 0 ||
      completeFormData.equipment.length === 0 ||
      completeFormData.funding.length === 0 ||
      Object.values(completeFormData).some((value) => value === "")
    ) {
      setErr(true);
      return;
    }
    console.log("Form Data:", completeFormData);
    const payload = {
      ...completeFormData,
      activityLeader: isLeader ? String(user.id) : completeFormData.activityLeader,
    };

    dispatch(AddActivityCard(payload))
      .unwrap()
      .then(() => {
        setSuccessMessage(true);
        setErr(false);
      })
      .catch((error) => {
        console.error("Error adding activity card:", error);
        setErr(true);
        setSuccessMessage(false);
      });
  };

  // Function to create a Word document
  const exportToWord = () => {
    // Create a new document
    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 1000,
                right: 1000,
                bottom: 1000,
                left: 1000,
              },
            },
          },
          children: [
            // Header with logo and title
            new Paragraph({
              children: [
                new TextRun({
                  text: "جمعية كشافة الرسالة الاسلامية",
                  bold: true,
                  size: 28,
                  font: "Arial",
                  rtl: true,
                }),
              ],
              alignment: AlignmentType.RIGHT,
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: "المفوضية العامة",
                  bold: true,
                  size: 24,
                  font: "Arial",
                  rtl: true,
                }),
              ],
              alignment: AlignmentType.RIGHT,
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: "البطاقة الفنية",
                  bold: true,
                  size: 32,
                  font: "Arial",
                  rtl: true,
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: {
                after: 300,
              },
            }),

            // Basic information
            createRtlRow("عنوان النشاط", formData.activityTitle),
            createRtlRow("الجانب", formData.aspect),
            createRtlRow("المجال", formData.field),
            createRtlRow("الهدف", formData.objective),
            createRtlRow("المؤشّر", formData.indicator),
            createRtlRow("نوع النّشاط", formData.activityType),
            createRtlRow("قائد/ة النشاط", formData.activityLeader),
            createRtlRow("الشّعار", formData.slogan),
            createRtlRow("الفئة المستهدفة وعددهم", formData.targetGroup),
            createRtlRow("المكان", formData.location),
            createRtlRow("تاريخ ووقت النشاط", formData.activityDatetime),
            createRtlRow("المدّة", formData.timeAndDuration),

            // Program details table
            new Paragraph({
              children: [
                new TextRun({
                  text: "البرنامج بالتّفصيل",
                  bold: true,
                  size: 28,
                  font: "Arial",
                  rtl: true,
                }),
              ],
              alignment: AlignmentType.RIGHT,
              spacing: {
                before: 300,
                after: 200,
              },
            }),
            createProgramTable(),

            // Equipment table
            new Paragraph({
              children: [
                new TextRun({
                  text: "التّجهيزات المطلوبة",
                  bold: true,
                  size: 28,
                  font: "Arial",
                  rtl: true,
                }),
              ],
              alignment: AlignmentType.RIGHT,
              spacing: {
                before: 300,
                after: 200,
              },
            }),
            createEquipmentTable(),

            // Funding table
            new Paragraph({
              children: [
                new TextRun({
                  text: "مصادر التمويل",
                  bold: true,
                  size: 28,
                  font: "Arial",
                  rtl: true,
                }),
              ],
              alignment: AlignmentType.RIGHT,
              spacing: {
                before: 300,
                after: 200,
              },
            }),
            createFundingTable(),
          ],
        },
      ],
    });

    // Helper function to create RTL rows
    function createRtlRow(label, value) {
      return new Paragraph({
        children: [
          new TextRun({
            text: `${label}: `,
            bold: true,
            size: 24,
            font: "Arial",
            rtl: true,
          }),
          new TextRun({
            text: value || "",
            size: 24,
            font: "Arial",
            rtl: true,
          }),
        ],
        alignment: AlignmentType.RIGHT,
        spacing: {
          after: 200,
        },
      });
    }

    // Helper function to create program table
    function createProgramTable() {
      const filteredRows = filterEmptyRows(programRows);

      const tableRows = filteredRows.map((row) => {
        return new TableRow({
          children: [
            new TableCell({
              children: [
                new Paragraph({
                  text: row.technique || "",
                  alignment: AlignmentType.RIGHT,
                }),
              ],
              width: {
                size: 25,
                type: WidthType.PERCENTAGE,
              },
            }),
            new TableCell({
              children: [
                new Paragraph({
                  text: row.content || "",
                  alignment: AlignmentType.RIGHT,
                }),
              ],
              width: {
                size: 25,
                type: WidthType.PERCENTAGE,
              },
            }),
            new TableCell({
              children: [
                new Paragraph({
                  text: row.timing || "",
                  alignment: AlignmentType.RIGHT,
                }),
              ],
              width: {
                size: 25,
                type: WidthType.PERCENTAGE,
              },
            }),
            new TableCell({
              children: [
                new Paragraph({
                  text: row.programDetail || "",
                  alignment: AlignmentType.RIGHT,
                }),
              ],
              width: {
                size: 25,
                type: WidthType.PERCENTAGE,
              },
            }),
          ],
        });
      });

      // Add header row
      const headerRow = new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                text: "التّقنية المستخدمة",
                alignment: AlignmentType.RIGHT,
              }),
            ],
            width: {
              size: 25,
              type: WidthType.PERCENTAGE,
            },
          }),
          new TableCell({
            children: [
              new Paragraph({
                text: "الفقرة (المحتوى)",
                alignment: AlignmentType.RIGHT,
              }),
            ],
            width: {
              size: 25,
              type: WidthType.PERCENTAGE,
            },
          }),
          new TableCell({
            children: [
              new Paragraph({
                text: "التّوقيت (من.. إلى..)",
                alignment: AlignmentType.RIGHT,
              }),
            ],
            width: {
              size: 25,
              type: WidthType.PERCENTAGE,
            },
          }),
          new TableCell({
            children: [
              new Paragraph({
                text: "البرنامج بالتّفصيل",
                alignment: AlignmentType.RIGHT,
              }),
            ],
            width: {
              size: 25,
              type: WidthType.PERCENTAGE,
            },
          }),
        ],
      });

      tableRows.unshift(headerRow);

      return new DocxTable({
        rows: tableRows,
        width: {
          size: 100,
          type: WidthType.PERCENTAGE,
        },
        borders: {
          top: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          bottom: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          left: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          right: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          insideHorizontal: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          insideVertical: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
        },
      });
    }

    // Helper function to create equipment table
    function createEquipmentTable() {
      const filteredRows = filterEmptyRows(equipmentRows);

      const tableRows = filteredRows.map((row) => {
        return new TableRow({
          children: [
            new TableCell({
              children: [
                new Paragraph({
                  text: row.estimatedCost || "",
                  alignment: AlignmentType.RIGHT,
                }),
              ],
              width: {
                size: 33,
                type: WidthType.PERCENTAGE,
              },
            }),
            new TableCell({
              children: [
                new Paragraph({
                  text: row.quantity || "",
                  alignment: AlignmentType.RIGHT,
                }),
              ],
              width: {
                size: 33,
                type: WidthType.PERCENTAGE,
              },
            }),
            new TableCell({
              children: [
                new Paragraph({
                  text: row.equipmentType || "",
                  alignment: AlignmentType.RIGHT,
                }),
              ],
              width: {
                size: 34,
                type: WidthType.PERCENTAGE,
              },
            }),
          ],
        });
      });

      // Add header row
      const headerRow = new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                text: "الكلفة المقدرة",
                alignment: AlignmentType.RIGHT,
              }),
            ],
            width: {
              size: 33,
              type: WidthType.PERCENTAGE,
            },
          }),
          new TableCell({
            children: [
              new Paragraph({
                text: "الكمية",
                alignment: AlignmentType.RIGHT,
              }),
            ],
            width: {
              size: 33,
              type: WidthType.PERCENTAGE,
            },
          }),
          new TableCell({
            children: [
              new Paragraph({
                text: "النوع / المادة / الخدمة",
                alignment: AlignmentType.RIGHT,
              }),
            ],
            width: {
              size: 34,
              type: WidthType.PERCENTAGE,
            },
          }),
        ],
      });

      tableRows.unshift(headerRow);

      return new DocxTable({
        rows: tableRows,
        width: {
          size: 100,
          type: WidthType.PERCENTAGE,
        },
        borders: {
          top: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          bottom: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          left: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          right: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          insideHorizontal: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          insideVertical: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
        },
      });
    }

    // Helper function to create funding table
    function createFundingTable() {
      const filteredRows = filterEmptyRows(fundingRows);

      const tableRows = filteredRows.map((row) => {
        return new TableRow({
          children: [
            new TableCell({
              children: [
                new Paragraph({
                  text: row.fundingValue || "",
                  alignment: AlignmentType.RIGHT,
                }),
              ],
              width: {
                size: 50,
                type: WidthType.PERCENTAGE,
              },
            }),
            new TableCell({
              children: [
                new Paragraph({
                  text: row.fundingSource || "",
                  alignment: AlignmentType.RIGHT,
                }),
              ],
              width: {
                size: 50,
                type: WidthType.PERCENTAGE,
              },
            }),
          ],
        });
      });

      // Add header row
      const headerRow = new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                text: "القيمة (مالية -- عينية...)",
                alignment: AlignmentType.RIGHT,
              }),
            ],
            width: {
              size: 50,
              type: WidthType.PERCENTAGE,
            },
          }),
          new TableCell({
            children: [
              new Paragraph({
                text: "المصدر (أشخاص- جهات رسمية -- مؤسسات..)",
                alignment: AlignmentType.RIGHT,
              }),
            ],
            width: {
              size: 50,
              type: WidthType.PERCENTAGE,
            },
          }),
        ],
      });

      tableRows.unshift(headerRow);

      return new DocxTable({
        rows: tableRows,
        width: {
          size: 100,
          type: WidthType.PERCENTAGE,
        },
        borders: {
          top: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          bottom: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          left: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          right: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          insideHorizontal: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
          insideVertical: {
            style: BorderStyle.SINGLE,
            size: 1,
          },
        },
      });
    }

    // Generate the Word document
    Packer.toBlob(doc).then((blob) => {
      saveAs(blob, "البطاقة الفنية.docx");
    });
  };

  useEffect(() => {
    if (!isLeader) {
      dispatch(getLeaders());
    } else if (user?.id) {
      setFormData((prev) => ({ ...prev, activityLeader: String(user.id) }));
    }
  }, [dispatch, isLeader, user?.id]);
  return (
    <Container className="mt-4 mb-4 rtl">
      <Card className="shadow-sm">
        <Card.Header className="bg-success text-white py-3">
          <div className="d-flex align-items-center">
            <div className="me-3">
              <Image
                src={logo}
                roundedCircle
                width={60}
                height={60}
                className="bg-white p-1"
                alt="شعار الجمعية"
              />
            </div>
            <div>
              <h4 className="mb-0">جمعية كشافة الرسالة الاسلامية</h4>
              <p className="mb-0">المفوضية العامة - البطاقة الفنية</p>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="p-4">
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">عنوان النشاط</Form.Label>
              <Form.Control
                type="text"
                name="activityTitle"
                value={formData.activityTitle}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-bold">الجانب</Form.Label>
                  <Form.Control
                    type="text"
                    name="aspect"
                    value={formData.aspect}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-bold">المجال</Form.Label>
                  <Form.Control
                    type="text"
                    name="field"
                    value={formData.field}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">الهدف</Form.Label>
              <Form.Control
                type="text"
                name="objective"
                value={formData.objective}
                onChange={handleInputChange}
              />
            </Form.Group>

            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-bold">المؤشّر</Form.Label>
                  <Form.Control
                    type="text"
                    name="indicator"
                    value={formData.indicator}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-bold">نوع النّشاط</Form.Label>
                  <Form.Control
                    type="text"
                    name="activityType"
                    value={formData.activityType}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                   <Form.Label className="fw-bold">قائد/ة النشاط</Form.Label>
                  {isLeader ? (
                    <Form.Control
                      type="text"
                      readOnly
                      value={user?.name || "قائد الفرقة"}
                      className="rounded-3 shadow-sm"
                    />
                  ) : (
                    <Form.Select
                      name="activityLeader"
                      value={formData.activityLeader}
                      onChange={handleInputChange}
                      className="rounded-3 shadow-sm"
                      required
                    >
                      <option value="">اختيار القائد/ة</option>
                      {leadersOption}
                    </Form.Select>
                  )}
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-bold">الشّعار</Form.Label>
                  <Form.Control
                    type="text"
                    name="slogan"
                    value={formData.slogan}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-bold">
                    الفئة المستهدفة وعددهم
                  </Form.Label>
                  <Row>
                    <Col xs={8}>
                      <Form.Control
                        type="text"
                        name="targetGroup"
                        value={formData.targetGroup}
                        onChange={handleInputChange}
                        placeholder="الفئة المستهدفة"
                      />
                    </Col>
                    <Col xs={4}>
                      <Form.Control
                        type="number"
                        name="participantsCount"
                        value={formData.participantsCount}
                        onChange={handleInputChange}
                        placeholder="عددهم"
                      />
                    </Col>
                  </Row>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-bold">المكان</Form.Label>
                  <Form.Control
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-4">
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-bold">تاريخ ووقت النشاط</Form.Label>
                  <Form.Control
                    type="datetime-local"
                    name="activityDatetime"
                    value={formData.activityDatetime}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-bold">المدّة</Form.Label>
                  <Form.Control
                    type="text"
                    name="timeAndDuration"
                    value={formData.timeAndDuration}
                    onChange={handleInputChange}
                    placeholder="مثال: ساعتان"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Card className="mb-4">
              <Card.Header className="bg-success text-white text-center py-2">
                <h5 className="mb-0">البرنامج بالتّفصيل</h5>
              </Card.Header>
              <Card.Body>
                <Table responsive bordered hover>
                  <thead className="table-light">
                    <tr>
                      <th>التّوقيت من </th>
                      <th>التّوقيت إلى</th>
                      <th>الفقرة (المحتوى)</th>
                      <th>التّقنية المستخدمة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {programRows.map((row, index) => (
                      <tr key={`program-${index}`}>
                        <td>
                          <Form.Control
                            type="text"
                            value={row.timingfrom}
                            onChange={(e) =>
                              handleProgramRowChange(
                                index,
                                "timingfrom",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td>
                          <Form.Control
                            type="text"
                            value={row.timingto}
                            onChange={(e) =>
                              handleProgramRowChange(
                                index,
                                "timingto",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td>
                          <Form.Control
                            type="text"
                            value={row.content}
                            onChange={(e) =>
                              handleProgramRowChange(
                                index,
                                "content",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td>
                          <Form.Control
                            type="text"
                            value={row.technique}
                            onChange={(e) =>
                              handleProgramRowChange(
                                index,
                                "technique",
                                e.target.value
                              )
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <Button
                  variant="light"
                  className="border"
                  size="sm"
                  onClick={addProgramRow}
                >
                  + إضافة سطر جديد
                </Button>
              </Card.Body>
            </Card>

            <Card className="mb-4">
              <Card.Header className="bg-success text-white text-center py-2">
                <h5 className="mb-0">التّجهيزات المطلوبة</h5>
              </Card.Header>
              <Card.Body>
                <Table responsive bordered hover>
                  <thead className="table-light">
                    <tr>
                      <th>النوع / المادة / الخدمة</th>
                      <th>الكمية</th>
                      <th>الكلفة المقدرة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {equipmentRows.map((row, index) => (
                      <tr key={`equipment-${index}`}>
                        <td>
                          <Form.Control
                            type="text"
                            value={row.equipmentType}
                            onChange={(e) =>
                              handleEquipmentRowChange(
                                index,
                                "equipmentType",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td>
                          <Form.Control
                            type="text"
                            value={row.quantity}
                            onChange={(e) =>
                              handleEquipmentRowChange(
                                index,
                                "quantity",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td>
                          <Form.Control
                            type="text"
                            value={row.estimatedCost}
                            onChange={(e) =>
                              handleEquipmentRowChange(
                                index,
                                "estimatedCost",
                                e.target.value
                              )
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <Button
                  variant="light"
                  className="border"
                  size="sm"
                  onClick={addEquipmentRow}
                >
                  + إضافة سطر جديد
                </Button>
              </Card.Body>
            </Card>

            <Card className="mb-4">
              <Card.Header className="bg-success text-white text-center py-2">
                <h5 className="mb-0">مصادر التمويل</h5>
              </Card.Header>
              <Card.Body>
                <Table responsive bordered hover>
                  <thead className="table-light">
                    <tr>
                      <th>المصدر (أشخاص- جهات رسمية -- مؤسسات..)</th>
                      <th>القيمة (مالية -- عينية...)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fundingRows.map((row, index) => (
                      <tr key={`funding-${index}`}>
                        <td>
                          <Form.Control
                            type="text"
                            value={row.fundingSource}
                            onChange={(e) =>
                              handleFundingRowChange(
                                index,
                                "fundingSource",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td>
                          <Form.Control
                            type="text"
                            value={row.fundingValue}
                            onChange={(e) =>
                              handleFundingRowChange(
                                index,
                                "fundingValue",
                                e.target.value
                              )
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <Button
                  variant="light"
                  className="border"
                  size="sm"
                  onClick={addFundingRow}
                >
                  + إضافة سطر جديد
                </Button>
              </Card.Body>
            </Card>

            <div className="text-center mt-4">
              <div className="d-flex justify-content-center gap-3">
                <Button
                  type="submit"
                  variant="success"
                  size="lg"
                  className="px-5 rounded-pill"
                >
                  حفظ البيانات
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  className="px-5 rounded-pill"
                  onClick={exportToWord}
                >
                  تصدير كملف Word
                </Button>
              </div>
            </div>
          </Form>
        </Card.Body>
        {Err ? (
          <Alert
            show={Err}
            variant="danger"
            onClose={() => setErr(false)}
            className="m-2"
            dismissible
          >
            An Error Occured ! Please Check Your Inputs
          </Alert>
        ) : null}
        {successMessage ? (
          <Alert
            show={successMessage}
            variant="success"
            onClose={() => setSuccessMessage(false)}
            className="m-2"
            dismissible
          >
            Added Activity Card Success !
          </Alert>
        ) : null}
      </Card>
    </Container>
  );
}

export default TechnicalCardForm;
