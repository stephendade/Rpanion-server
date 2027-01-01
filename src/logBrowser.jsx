import Button from 'react-bootstrap/Button';
import Table from 'react-bootstrap/Table';
import Accordion from 'react-bootstrap/Accordion';
import React from 'react'

import basePage from './basePage.jsx';

import './css/styles.css';

const modifiedTime = new Intl.DateTimeFormat(undefined, {
  year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
})

class LoggerPage extends basePage {
  constructor (props, useSocketIO = true) {
    super(props, useSocketIO)
    this.state = {
      ...this.state,
      TlogFiles: [],
      BinlogFiles: [],
      KMZlogFiles: [],
      MediaFiles: [],
      diskSpaceStatus: "",
      conversionLogStatus: 'N/A',
      videoStreamStatus: 'N/A',
      doLogConversion: true
    }

    //Socket.io client for reading update values
    this.socket.on('LogConversionStatus', function (msg) {
      this.setState({ conversionLogStatus: msg })
    }.bind(this))
    this.socket.on('VideoStreamStatus', function (msg) {
    this.setState({ videoStreamStatus: msg })
    }.bind(this))
    this.socket.on('reconnect', function () {
      //refresh state
      this.componentDidMount()
    }.bind(this))
  }


  handleDoLogConversion = () => {
    //user clicked enable/disable log conversion
    fetch('/api/logconversion', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.state.token}`
        },
        body: JSON.stringify({
            doLogConversion: !this.state.doLogConversion,
        })
      }).then(response => response.json()).then(state => { this.setState(state) });
  }
  componentDidMount() {
    fetch(`/api/logfiles`, {headers: {Authorization: `Bearer ${this.state.token}`}}).then(response => response.json()).then(state => { this.setState(state); this.loadDone() });
    fetch(`/api/diskinfo`, {headers: {Authorization: `Bearer ${this.state.token}`}}).then(response => response.json()).then(state => { this.setState(state) });
    fetch(`/api/logconversioninfo`, {headers: {Authorization: `Bearer ${this.state.token}`}}).then(response => response.json()).then(state => { this.setState(state); this.loadDone() })
  }

  renderTitle() {
    return "Flight Log and Media Browser";
  }

  // create an html table from a list of logfiles
  renderLogTableData(logfilelist) {
    const baseUrl = window.location.origin;
    return logfilelist.map((log) => {
      return (
        <tr key={log.key}>
          <td><a href={baseUrl + "/logdownload/" + log.key} download={log.name}>{log.key}</a></td>
          <td>{log.size} KB</td>
          <td>{modifiedTime.format(log.modified)}</td>
        </tr>
      )
    });
  }

  // create an html table from a list of media files, sorted from newest to oldest
  renderMediaTableData(logfilelist) {
    // clone the list and sort with newest first
    const baseUrl = window.location.origin;
    const sorted = [...logfilelist].sort((a, b) => b.modified - a.modified);

    return sorted.map((log) => {
      return (
        <tr key={log.key}>
          <td><a href={baseUrl + "/media/" + log.key} download={log.name}>{log.key}</a></td>
          <td>{log.size} KB</td>
          <td>{modifiedTime.format(log.modified)}</td>
        </tr>
      )
    });
  }

  clearLogs = (event) => {
    //this.setState((state) => ({ value: state.value + 1}));
    const id = event.target.id;
    this.setState({ waiting: true }, () => {
      fetch('/api/deletelogfiles', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.state.token}`
        },
        body: JSON.stringify({
          logtype: id,
        })
      }).then(response => response.json())
        .then(() => {
          this.componentDidMount();
          this.setState({ waiting: false });
        })
        .catch(error => {
          this.setState({ waiting: false, error: "Error deleting logfiles: " + error });
        });
    });
    event.preventDefault();
  }

  renderContent() {
    return (
      <div style={{ width: 600 }}>
        <p><i>Save and download flight logs and saved photos/videos</i></p>
        <p>Disk Space: {this.state.diskSpaceStatus}</p>
        <Accordion defaultActiveKey="0">
          <Accordion.Item eventKey="0">
            <Accordion.Header>Telemetry Logs</Accordion.Header>
            <Accordion.Body>
              <p>Telemetry Logging can be enabled or disabled in the &quot;Flight Controller&quot; page.</p>
              <div className="form-group row" style={{ marginBottom: '5px' }}>
                <div className="col-sm-8">
                <Button id='tlog' onClick={this.clearLogs}>Clear inactive logs</Button>
                </div>
              </div>
              <Table id='Tlogfile' striped bordered hover size="sm">
                <thead>
                  <tr><th>File Name</th><th>Size</th><th>Modified</th></tr>
                </thead>
                <tbody>
                  {this.renderLogTableData(this.state.TlogFiles)}
                </tbody>
              </Table>
            </Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="1">
            <Accordion.Header>Bin Logs</Accordion.Header>
            <Accordion.Body>
              <p>This requires the <code>LOG_BACKEND_TYPE</code> parameter in ArduPilot set to <code>Mavlink</code>. A high baudrate to the flight controller (921500 or greater) is required.</p>
              <div className="form-group row" style={{ marginBottom: '5px' }}>
                <div className="col-sm-8">
                <Button id='binlog' onClick={this.clearLogs}>Clear inactive logs</Button>
                </div>
              </div>
              <Table id='Binlogfile' striped bordered hover size="sm">
                <thead>
                  <tr><th>File Name</th><th>Size</th><th>Modified</th></tr>
                </thead>
                <tbody>
                  {this.renderLogTableData(this.state.BinlogFiles)}
                </tbody>
              </Table>
            </Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="2">
            <Accordion.Header>KMZ Files</Accordion.Header>
            <Accordion.Body>
              <p>KMZ files created from the Telemetry Logs every 20 seconds.</p>
              
              <div className="form-group row" style={{ marginBottom: '5px' }}>
                <div className="col-sm-8">
                  <Button onClick={this.handleDoLogConversion} className="btn btn-primary">{this.state.doLogConversion === true ? 'Disable' : 'Enable'}</Button>
                </div>
              </div>
              <p>Status: {this.state.conversionLogStatus}</p>
              <div className="form-group row" style={{ marginBottom: '5px' }}>
                <div className="col-sm-8">
                <Button id='kmzlog' onClick={this.clearLogs}>Clear KMZ files</Button>
                </div>
              </div>
              <Table id='KMZlogfile' striped bordered hover size="sm">
                <thead>
                  <tr><th>File Name</th><th>Size</th><th>Modified</th></tr>
                </thead>
                <tbody>
                  {this.renderLogTableData(this.state.KMZlogFiles)}
                </tbody>
              </Table>
            </Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="3">
            <Accordion.Header>Photo and Video Files</Accordion.Header>
            <Accordion.Body>
              <p>Photos and video files recorded by Rpanion</p>
              
              <div className="form-group row" style={{ marginBottom: '5px' }}>
                <div className="col-sm-8">
                  <p>Status: {this.state.videoStreamStatus}</p>
                </div>
              </div>
              <div className="form-group row" style={{ marginBottom: '5px' }}>
                <div className="form-group row" style={{ marginBottom: '5px' }}>
                <div className="col-sm-8">
                <Button id='media' onClick={this.clearLogs}>Delete all media files and subdirectories</Button>
                </div>
              </div>
              </div>
              <Table id='Mediafile' striped bordered hover size="sm">
                <thead>
                  <tr><th>File Name</th><th>Size</th><th>Modified</th></tr>
                </thead>
              </Table>

              <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                <Table striped bordered hover size="sm">
                  <tbody>
                    {this.renderMediaTableData(this.state.MediaFiles)}
                  </tbody>
                </Table>
              </div>
            </Accordion.Body>
          </Accordion.Item>
        </Accordion>
      </div>
    );
  }
}


export default LoggerPage;
