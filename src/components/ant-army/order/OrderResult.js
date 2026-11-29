import { Fragment, useEffect, useState } from 'react';
import BreadCrumb from '../../../layout/Breadcrumb'
import { Container, Row, Col, Card, CardBody, CardHeader, Button, Collapse, CardFooter, Modal, ModalBody, ModalFooter, Form } from 'reactstrap'
import DataTable from 'react-data-table-component'
import { getDate, getDateTime, getFilterDate, toFixed } from '../../../util/helpper';
import { Filters } from '../../../constant';
import { BoxCriteriaDate, BoxSearch } from '../criteria/Criteria';
import { Typeahead } from 'react-bootstrap-typeahead';
import { Upload } from 'react-feather';
import { getOrderEdit, getOrderList, getOrderMaster } from '../../../util/order';
import { BoxError, BoxLoading, BoxSuccess } from '../criteria/BoxAlert';
import { useForm } from 'react-hook-form';

const customStyles = {
    headCells: {
        style: {
          justifyContent: "center",
          textAlign: "center",
        },
    },
};

const channels = [
    { id: 'Shopee', name: 'Shopee' },
    { id: 'TIKTOK', name: 'TIKTOK' },
    { id: 'LINE OA', name: 'LINE OA' },
];

const repeacts = [
    { id: '1', name: '1' },
    { id: '2', name: '2' },
    { id: '3', name: '3' },
    { id: '4', name: '4' },
    { id: '5', name: '>5' },
];
const spendings = [
    { id: '1', name: '1' },
    { id: '2', name: '2' },
    { id: '3', name: '3' },
    { id: '4', name: '4' },
    { id: '5', name: '5' },
    { id: '6', name: '6' },
    { id: '7', name: '7' },
    { id: '8', name: '8' },
    { id: '9', name: '9' },
    { id: '10', name: '>10' },
];

const filterList = [
    {
        title: 'Order Channel',
        name: 'channels',
        list: []
    },
    {
        title: 'Repeact purchase',
        name: 'repeacts',
        list: []
    },
    {
        title: 'Spending',
        name: 'spendings',
        list: []
    },
    {
        title: 'Warehouse',
        name: 'warehouses',
        list: []
    },
    {
        title: 'Status จัดส่ง',
        name: 'statusTransfers',
        list: []
    },
    {
        title: 'Status ชำระเงิน',
        name: 'statusPayments',
        list: []
    },
]

const init = {
    channels: [],
    repeacts: [],
    spendings: [],
    warehouses: [],
    statusTransfers: [],
    statusPayments: [],
}

const OrderResult = () => {
    const [data, setData] = useState([]);
    const [isFilter, setIsFilter] = useState(false);
    const [filter, setFilter] = useState({ ...init });
    const [isHealth, setIsHealth] = useState(true);
    const [resetPagination, setResetPagination] = useState(false);

    const [dataEdit, setDataEdit] = useState({});
    const [openEdit, setOpenEdit] = useState(false);

    const [channels, setChannels] = useState([]);
    const [repeacts, setRepeacts] = useState([]);
    const [spendings, setSpendings] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [statusTransfers, setStatusTransfers] = useState([]);
    const [statusPayment, setStatusPayment] = useState([]);

    useEffect(() => {
        getMasterData();
    }, [])

    const getMasterData = async () => {
        const res = await getOrderMaster({});
        setChannels(
            (res?.data?.channels || []).map((m) => ({ id: m, name: m }))
        );
        setRepeacts(
            (res?.data?.repeatpurchases || []).map((m) => ({ id: m.label, name: m.label, min: m.min, max: m.max }))
        );
        setSpendings(
            (res?.data?.spendings || []).map((m) => ({ id: m.label, name: m.label, begin: m.begin, end: m.end }))
        );
        setWarehouses(
            (res?.data?.warehouses || []).map((m) => ({ id: m, name: m }))
        );
        setStatusTransfers(
            (res?.data?.deliverystatuses || []).map((m) => ({ id: m, name: m }))
        );
        setStatusPayment(
            (res?.data?.paymentstatuses || []).map((m) => ({ id: m, name: m }))
        );
    }

    const [criteria, setCriteria] = useState({
        customType: '',
        keyword: '',
        startDate: '',
        endDate: '',
        ...init
    })

    function mappingData(data){
        const list = [];
    
        data.forEach((m, i) => {
            list.push({
                orderid: m?.orderid || '',
                orderno: m?.orderno || '',
                orderchannel: m?.orderchannel || '',
                orderdate: getDate(m?.orderdate || ''),
                paymentdate: getDateTime(m?.paymentdate || ''),
                product: m?.product || '',
                paymentamount: toFixed(m?.paymentamount || 0, 2),
                warehouse: m?.warehouse || '',
                invoiceno: m?.invoiceno || '',
                receiptno: m?.receiptno || '',
                trackingcode: m?.trackingcode || '',
                deliverydate: getDateTime(m?.deliverydate || ''),
                statusdelivery: m?.deliverystatus || '',
                paymentstatus: m?.paymentstatus,
                paymentchannel: m?.paymentchannel || '',
                customername: m?.customername || '',
                customerphone: m?.customerphone || '',
                customeraddress: m?.customeraddress || '',
            });
        })
        
        return list;
    }

    const fetch = async (_criteria) => { 
        const filterDate = getFilterDate(_criteria);

        const formValue = {
            page: 1,
            itemperpage: 10000,
            filterbegin: filterDate?.startDate || '',
            filterend: filterDate?.endDate || '',
            keyword: _criteria?.keyword || '',
            orderchannel: _criteria.channels.map((m) => m.id) || '',
            repeatpurchases: _criteria.repeacts,
            spendings: _criteria.spendings,
            warehouse: _criteria.warehouses.map((m) => m.id) || '',
            deliverystatus: _criteria.statusTransfers.map((m) => m.id) || '',
            paymentstatus: _criteria.statusPayments.map((m) => m.id) || '',
        }

        const res = await getOrderList({ ...formValue });
        setData(mappingData(res?.list || []));
        setResetPagination(prev => !prev);
    }

    useEffect(() => {
        fetch(criteria);
    }, [criteria])

    const onChangeCriteria = (name, value) => {
        if (name === 'startDate' || name === 'endDate') {
        setCriteria({
            ...criteria,
            [name]: value,
        })
        } else if (name === 'customType') {
            setCriteria({
                ...criteria,
                [name]: criteria[name] === value ? '' : value,
                startDate: '',
                endDate: ''
            })
        } else {
            setCriteria({
                ...criteria,
                [name]: value
            })
        }
    }

    const onClearDate = () => {
        setCriteria({
            ...criteria,
            startDate: '',
            endDate: ''
        })
    }

    const onChangeFilter = (name, value) => {
        setFilter({
            ...filter,
            [name]: value
        })
    }

    const onSubmitFilter = () => {
        setCriteria({ ...criteria, ...filter });
        setIsFilter(false);
    }

    const onClearFilter = () => {
        setFilter({ ...init });
        setCriteria({ ...criteria, ...init });
        setIsFilter(false);
    }

    const handleEdit = (row) => {
        setOpenEdit(true);
        setDataEdit({ ...row });
    }

    const onSuccess = () => {
        setOpenEdit(false);
        fetch(criteria);
    }

    return (
        <Fragment>
            <BreadCrumb 
                parent="Home"
                subparent="Dashboard"
                title="Order"
                isHealth={isHealth}
                setIsHealth={setIsHealth}
            />

            <DialogEdit 
                open={openEdit}
                setOpen={setOpenEdit}
                onSuccess={onSuccess}
                dataEdit={dataEdit}
            />

            <Container fluid={true} style={{ marginTop: '30px' }}>
                <Row style={{ marginBottom: '34px', background: '#F1F1F1', margin: '0px 4px 20px' }}>
                    <Col sm="12" md="6" lg="4">
                        <BoxSearch 
                            value={criteria.keyword}
                            onChange={onChangeCriteria}
                        />
                    </Col>
                    <Col sm="12" md="6" lg="8">
                        <BoxCriteriaDate
                            type={criteria.customType}
                            startDate={criteria.startDate}
                            endDate={criteria.endDate}
                            onChange={onChangeCriteria}
                            onClear={onClearDate}
                        />
                    </Col>
                </Row>

                <Row>
                    <Col md='12' lg="12" xl="8">
                        <div className="default-according style-1 faq-accordion" id="accordionoc">
                            <Card style={{ boxShadow: 'none' }}>
                                <CardHeader style={{ boxShadow: 'none' }}>
                                    <h5 className="mb-0">
                                        <Button color="link ps-0" data-toggle="collapse" onClick={() => setIsFilter(!isFilter)}
                                            data-target="#collapseicon" aria-expanded={isFilter} aria-controls="collapseicon">{Filters}</Button>
                                    </h5>
                                </CardHeader>
                                <Collapse isOpen={isFilter}>
                                    <CardBody className="animate-chk" style={{ boxShadow: 'none' }}> 
                                        {filterList.map((item, i) => (
                                            <Row className='mb-3' key={i}>
                                                <Col xs='4' sm='4' md='4' lg='3' xl='3'>
                                                    <div className='pull-right' style={{ textAlign: 'right' }}>
                                                        <p style={{ fontSize: 13, margin: 0, marginTop: item.name === 'provinces' ? '7px' : 0 }}>{item.title} :</p>
                                                    </div>
                                                </Col>
                                                <Col xs='8' sm='8' md='8' lg='9' xl='9'>
                                                    <div>
                                                        <Typeahead
                                                            id="multiple-typeahead"
                                                            clearButton
                                                            labelKey="name"
                                                            multiple
                                                            options={
                                                                item.name === "channels" ? channels
                                                                : item.name === "repeacts" ? repeacts
                                                                : item.name === "spendings" ? spendings
                                                                : item.name === "warehouses" ? warehouses
                                                                : item.name === "statusTransfers" ? statusTransfers
                                                                : item.name === "statusPayments" ? statusPayment
                                                                : item.list
                                                            }
                                                            placeholder="Please select"
                                                            selected={filter[item.name]}
                                                            onChange={(e) => onChangeFilter(item.name, e)}
                                                        />
                                                    </div>
                                                </Col>
                                            </Row>
                                        ))}    
                                    </CardBody>
                                    <CardFooter className='flex text-center gap-3'>
                                        <Button color="default" className='text-center' style={{ maxWidth: 150, textDecoration: 'underline' }} onClick={() => onClearFilter()}>Clear</Button>
                                        <Button color='dark' className='text-center' style={{ maxWidth: 150 }} onClick={() => onSubmitFilter()}>Search</Button>
                                    </CardFooter>
                                </Collapse>
                            </Card>
                        </div>
                    </Col>
                </Row>
                <Row>
                    <Col sm="12">
                        <Card style={{ boxShadow: 'none' }}>
                            <CardHeader>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h5>{`Result ${toFixed(data.length)} record`}</h5>
                                    <Button color="primary" outline className='btn-js1 text-center' style={{ display: 'flex', alignItems: 'center' }}><Upload size={18} style={{ marginRight: '5px' }} /> Generate Report</Button>
                                </div>
                            </CardHeader>
                            <CardBody>
                                <div className="table-responsive support-table">
                                    <DataTable
                                        columns={
                                        columns(
                                            handleEdit
                                        )
                                    }
                                        data={data}
                                        striped={true}
                                        center={true}
                                        pagination
                                        customStyles={customStyles} 
                                        noDataComponent={
                                            <div style={{ padding: '10px', fontSize: '16px', height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                              ไม่มีข้อมูลแสดงในขณะนี้
                                            </div>
                                        }
                                        persistTableHead
                                        paginationResetDefaultPage={resetPagination}
                                        paginationPerPage={30}
                                        paginationRowsPerPageOptions={[10, 30, 50, 100]}
                                    />
                                </div>
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </Fragment>
    );
};

export default OrderResult;

const columns = (
    handleEdit
) =>[
    {
        name: "ID No.",
        selector: (row) => row["orderid"],
        sortable: true,
        center: true,
        wrap: true,
        minWidth: "150px",
    },
    {
        name: "Order No",
        selector: (row) => row["orderno"],
        sortable: true,
        center: false,
        wrap: true,
        minWidth: "250px",
    },
    {
        name: "ช่องทางการขาย",
        selector: (row) => row["orderchannel"],
        sortable: true,
        center: true,
        wrap: true,
        minWidth: "150px",
    },
    {
        name: "วันที่สั่งซื้อ",
        selector: (row) => row["orderdate"],
        sortable: true,
        center: true,
        wrap: true,
        minWidth: "150px",
    },
    {
        name: "วันที่ชำระ",
        selector: (row) => row["paymentdate"],
        sortable: true,
        center: true,
        wrap: true,
        minWidth: "200px",
    },
    {
        name: "สินค้า",
        selector: (row) => row["product"],
        sortable: true,
        center: false,
        wrap: true,
        minWidth: "300px",
    },
    {
        name: "จำนวนเงิน",
        selector: (row) => row["paymentamount"],
        sortable: true,
        center: true,
        wrap: true,
        minWidth: "130px",
    },
    {
        name: "รหัสคลัง/สาขา",
        selector: (row) => row["warehouse"],
        sortable: true,
        center: true,
        wrap: true,
        minWidth: "200px",
    },
    {
        name: "Invoice No",
        selector: (row) => row["invoiceno"],
        sortable: true,
        center: true,
        wrap: true,
        minWidth: "200px",
        cell: (row) => (!row.invoiceno ?
            <div>
                <span onClick={() => handleEdit(row)}>
                <i
                    className="fa fa-edit"
                    style={{
                        width: 35,
                        fontSize: 16,
                        padding: 11,
                        color: "#0307f6",
                        cursor: 'pointer',
                    }}
                ></i>
                </span>
            </div> : (
                <a
                    href="#"
                    onClick={(e) => {
                        e.preventDefault();
                        handleEdit(row);
                    }}
                    style={{
                        color: '#0307f6',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                    }}
                >
                    {row.invoiceno}
                </a>
            )
        )
    },
    {
        name: "Receipt No",
        selector: (row) => row["receiptno"],
        sortable: true,
        center: true,
        wrap: true,
        minWidth: "200px",
        cell: (row) => (!row.receiptno ?
            <div>
                <span onClick={() => handleEdit(row)}>
                <i
                    className="fa fa-edit"
                    style={{
                        width: 35,
                        fontSize: 16,
                        padding: 11,
                        color: "#0307f6",
                        cursor: 'pointer',
                    }}
                ></i>
                </span>
            </div> : (
                <a
                    href="#"
                    onClick={(e) => {
                        e.preventDefault();
                        handleEdit(row);
                    }}
                    style={{
                        color: '#0307f6',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                    }}
                >
                    {row.receiptno}
                </a>
            )
        )
    },
    {
        name: "Delivery No",
        selector: (row) => row["trackingcode"],
        sortable: true,
        center: false,
        wrap: true,
        minWidth: "200px",
    },
    {
        name: "Delivery date",
        selector: (row) => row["deliverydate"],
        sortable: true,
        center: true,
        wrap: true,
        minWidth: "200px",
    },
    {
        name: "Status จัดส่ง",
        selector: (row) => row["deliverystatus"],
        sortable: true,
        center: true,
        wrap: true,
        minWidth: "200px",
    },
    {
        name: "Status ชำระเงิน",
        selector: (row) => row["paymentstatus"],
        sortable: true,
        center: true,
        wrap: true,
        minWidth: "200px",
    },
    {
        name: "ช่องทางชำระเงิน",
        selector: (row) => row["paymentchannel"],
        sortable: true,
        center: true,
        wrap: true,
        minWidth: "200px",
    },
      {
        name: "ลูกค้า",
        selector: (row) => row["customername"],
        sortable: true,
        center: false,
        wrap: true,
        minWidth: "200px",
    },
      {
        name: "เบอร์ติดต่อ",
        selector: (row) => row["customerphone"],
        sortable: true,
        center: false,
        wrap: true,
        minWidth: "200px",
    },
      {
        name: "Zip Code",
        selector: (row) => row["customeraddress"],
        sortable: true,
        center: false,
        wrap: true,
        minWidth: "400px",
    },
]


export const DialogEdit = ({ open, setOpen, onSuccess, dataEdit }) => {
    const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [errorText, setErrorText] = useState('');
    const [success, setSuccess] = useState(false);

    const fetch = (_dataEdit) => {
        reset();

        if (_dataEdit) {
            setValue('orderid', _dataEdit.orderid);
            setValue('invoiceno', _dataEdit?.invoiceno || '');
            setValue('receiptno', _dataEdit?.receiptno || '');
        }
    }

    useEffect(() => {
        fetch(dataEdit);
    }, [dataEdit])

    const onSubmit = async (data) => {
        const res = await getOrderEdit({ ...data });
        setLoading(false);
        if (res?.result === 'error') {
            setError(true);
            setErrorText('เกิดข้อผิดพลาด ไม่สามารถบันทึกข้อมูลได้');
        } else {
            setSuccess(true);
        }
    };
    
    const onSubmitSuccess = () => {
        setSuccess(false);
        onSuccess();
    }

    return (<>

        <BoxLoading open={loading} setOpen={setLoading} />
        <BoxError open={error} setOpen={setError} text={errorText} />
        <BoxSuccess open={success} setOpen={onSubmitSuccess} />

        <Modal isOpen={open} toggle={() => setOpen(false)} centered>
            <ModalBody style={{ paddingTop: '30px', paddingBottom: '20px' }}>
                <Form className="needs-validation" noValidate="" onSubmit={handleSubmit(onSubmit)}>
                    <h5>แก้ไขข้อมูล</h5>
                    <Row className='my-2 g-4'>
                        <Col md='12'>
                            <h6 className='mb-2'>Invoice No *</h6>
                            <input 
                                className={`form-control ${errors.invoiceno && 'is-invalid'} mb-1`}
                                id="invoiceno"
                                type="text"
                                placeholder='Invoice No'
                                style={{ border: errors.invoiceno ? '1px solid red' : '1px solid #D1D1D1', padding: '14px' }}
                                {...register('invoiceno', {
                                    required: true,
                                })}
                            />
                            <span className="text-danger">{errors.invoiceno && (errors.invoiceno.message || 'กรุณากรอก Invoice No')}</span>
                        </Col>

                        <Col md='12'>
                            <h6 className='mb-2'>Receipt No *</h6>
                            <input 
                                className={`form-control ${errors.receiptno && 'is-invalid'} mb-1`}
                                id="invoiceno"
                                type="text"
                                placeholder='Receipt No'
                                style={{ border: errors.receiptno ? '1px solid red' : '1px solid #D1D1D1', padding: '14px' }}
                                {...register('receiptno', {
                                    required: true,
                                })}
                            />
                            <span className="text-danger">{errors.receiptno && (errors.receiptno.message || 'กรุณากรอก Receipt No')}</span>
                        </Col>
                    </Row>
                </Form>
            </ModalBody>

            <ModalFooter>
                <Button color="secondary" onClick={() => setOpen(false)}>
                    ยกเลิก
                </Button>

                <Button color="primary" onClick={handleSubmit(onSubmit)}>
                    ยืนยัน
                </Button>
            </ModalFooter>
        </Modal>
    </>)
}